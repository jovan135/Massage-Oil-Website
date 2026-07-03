import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminProducts } from "@/lib/catalog";
import { adminProductSchema } from "@/lib/validation";

async function requireAdmin() {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  return null;
}

export async function GET() {
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  return NextResponse.json({ products: await getAdminProducts() });
}

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  try {
    const payload = adminProductSchema.parse(await request.json());

    await prisma.product.create({
      data: {
        name: payload.name,
        slug: payload.slug,
        description: payload.description,
        image: payload.image || null,
        active: payload.active,
        variants: {
          create: payload.variants.map((variant) => ({
            sizeLabel: variant.sizeLabel,
            priceCents: variant.priceCents,
            active: variant.active,
            sortOrder: variant.sortOrder
          }))
        }
      }
    });

    return NextResponse.json({ products: await getAdminProducts() }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  try {
    const payload = adminProductSchema.parse(await request.json());

    if (!payload.id) {
      return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    }

    await prisma.product.update({
      where: { id: payload.id },
      data: {
        name: payload.name,
        slug: payload.slug,
        description: payload.description,
        image: payload.image || null,
        active: payload.active
      }
    });

    const existingVariantIds = payload.variants.flatMap((variant) => (variant.id ? [variant.id] : []));

    if (existingVariantIds.length > 0) {
      await prisma.productVariant.updateMany({
        where: {
          productId: payload.id,
          id: {
            notIn: existingVariantIds
          }
        },
        data: {
          active: false
        }
      });
    } else {
      await prisma.productVariant.updateMany({
        where: {
          productId: payload.id
        },
        data: {
          active: false
        }
      });
    }

    for (const variant of payload.variants) {
      if (variant.id) {
        await prisma.productVariant.update({
          where: { id: variant.id },
          data: {
            sizeLabel: variant.sizeLabel,
            priceCents: variant.priceCents,
            active: variant.active,
            sortOrder: variant.sortOrder
          }
        });
      } else {
        await prisma.productVariant.create({
          data: {
            productId: payload.id,
            sizeLabel: variant.sizeLabel,
            priceCents: variant.priceCents,
            active: variant.active,
            sortOrder: variant.sortOrder
          }
        });
      }
    }

    return NextResponse.json({ products: await getAdminProducts() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
