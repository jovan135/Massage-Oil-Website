import { prisma } from "@/lib/prisma";
import { toSettingsDTO } from "@/lib/delivery";

export async function getCatalogProducts() {
  return prisma.product.findMany({
    where: { active: true },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      image: true,
      active: true,
      variants: {
        where: { active: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          sizeLabel: true,
          priceCents: true,
          active: true
        }
      }
    }
  });
}

export async function getAdminProducts() {
  return prisma.product.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      image: true,
      active: true,
      variants: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          sizeLabel: true,
          priceCents: true,
          active: true,
          sortOrder: true
        }
      }
    }
  });
}

export async function getBusinessSettings() {
  const settings = await prisma.businessSettings.findUnique({
    where: { id: "default" }
  });

  if (!settings) {
    throw new Error("Business settings not found. Run the Prisma seed first.");
  }

  return settings;
}

export async function getBusinessSettingsDTO() {
  return toSettingsDTO(await getBusinessSettings());
}
