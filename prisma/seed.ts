import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.businessSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      businessName: process.env.BUSINESS_NAME ?? "Lush Flow Oils",
      businessEmail: process.env.BUSINESS_EMAIL ?? "orders@example.com",
      businessPhone: process.env.BUSINESS_PHONE ?? "+1 (868) 555-0142",
      deliveryFeeCents: 2500,
      deliveryStartHour: 10,
      deliveryEndHour: 18,
      activeWeekdays: "1,2,3,4,5,6",
      serviceAreaNotice:
        "Deliveries are available across our standard service area. We may contact you to confirm very remote addresses."
    }
  });

  const products = [
    {
      slug: "calm-release",
      name: "Calm Release Blend",
      description: "A soothing lavender, chamomile, and jojoba blend for deep relaxation sessions.",
      image:
        "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=900&q=80",
      variants: [
        { sizeLabel: "120ml", priceCents: 4500, sortOrder: 1 },
        { sizeLabel: "250ml", priceCents: 8200, sortOrder: 2 }
      ]
    },
    {
      slug: "warm-muscle",
      name: "Warm Muscle Recovery Oil",
      description: "Arnica, ginger, and sweet almond oil to support post-activity massage therapy.",
      image:
        "https://images.unsplash.com/photo-1615486363973-f79af8a4b84e?auto=format&fit=crop&w=900&q=80",
      variants: [
        { sizeLabel: "120ml", priceCents: 5200, sortOrder: 1 },
        { sizeLabel: "500ml", priceCents: 16400, sortOrder: 2 }
      ]
    },
    {
      slug: "couples-ritual",
      name: "Couples Ritual Oil",
      description: "A silky ylang-ylang and vanilla infusion designed for spa nights and couples massage.",
      image:
        "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=900&q=80",
      variants: [
        { sizeLabel: "120ml", priceCents: 5800, sortOrder: 1 },
        { sizeLabel: "250ml", priceCents: 10500, sortOrder: 2 }
      ]
    }
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        image: product.image,
        active: true
      },
      create: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        image: product.image,
        active: true
      }
    });

    const storedProduct = await prisma.product.findUniqueOrThrow({
      where: { slug: product.slug }
    });

    for (const variant of product.variants) {
      await prisma.productVariant.upsert({
        where: {
          productId_sizeLabel: {
            productId: storedProduct.id,
            sizeLabel: variant.sizeLabel
          }
        },
        update: {
          priceCents: variant.priceCents,
          sortOrder: variant.sortOrder,
          active: true
        },
        create: {
          productId: storedProduct.id,
          sizeLabel: variant.sizeLabel,
          priceCents: variant.priceCents,
          sortOrder: variant.sortOrder,
          active: true
        }
      });
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
