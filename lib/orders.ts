import { OrderStatus } from "@prisma/client";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/currency";
import { getBusinessSettingsDTO } from "@/lib/catalog";
import { getAvailableDeliverySlots, isValidDeliverySelection } from "@/lib/delivery";
import { sendOrderNotification } from "@/lib/email";
import { OrderConfirmationDTO, CheckoutRequest } from "@/lib/types";
import { checkoutSchema } from "@/lib/validation";

function createOrderNumber() {
  return `LFO-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

export async function createOrder(input: CheckoutRequest) {
  const payload = checkoutSchema.parse(input);
  const settings = await getBusinessSettingsDTO();
  const now = new Date();

  if (!isValidDeliverySelection(settings, payload.deliveryDate, payload.deliveryWindowStart, now)) {
    throw new Error(`Selected ${payload.fulfillmentMethod === "PICKUP" ? "pickup" : "delivery"} slot is no longer available. Please choose another slot.`);
  }

  const variants = await prisma.productVariant.findMany({
    where: {
      id: { in: payload.items.map((item) => item.variantId) },
      active: true,
      product: {
        active: true
      }
    },
    include: {
      product: true
    }
  });

  if (variants.length !== payload.items.length) {
    throw new Error("Some selected products are unavailable. Please refresh your cart.");
  }

  const variantById = new Map(variants.map((variant) => [variant.id, variant]));

  const orderItems = payload.items.map((item) => {
    const variant = variantById.get(item.variantId);

    if (!variant || variant.productId !== item.productId) {
      throw new Error("Product selection is invalid.");
    }

    return {
      productId: variant.productId,
      productNameSnapshot: variant.product.name,
      variantId: variant.id,
      sizeLabelSnapshot: variant.sizeLabel,
      unitPriceCents: variant.priceCents,
      quantity: item.quantity,
      lineTotalCents: item.quantity * variant.priceCents
    };
  });

  const subtotalCents = orderItems.reduce((sum, item) => sum + item.lineTotalCents, 0);
  const deliveryFeeCents = payload.fulfillmentMethod === "DELIVERY" ? settings.deliveryFeeCents : 0;
  const totalCents = subtotalCents + deliveryFeeCents;
  const slot = getAvailableDeliverySlots(settings, now).find(
    (entry) => entry.date === payload.deliveryDate && entry.start === payload.deliveryWindowStart
  );

  if (!slot) {
    throw new Error("Delivery slot could not be resolved.");
  }

  const order = await prisma.order.create({
    data: {
      orderNumber: createOrderNumber(),
      fulfillmentMethod: payload.fulfillmentMethod,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      customerEmail: payload.customerEmail || null,
      addressLine1:
        payload.fulfillmentMethod === "DELIVERY"
          ? payload.addressLine1 || ""
          : "Pickup at store",
      addressLine2: payload.addressLine2 || null,
      city: payload.fulfillmentMethod === "DELIVERY" ? payload.city || "" : "Pickup",
      deliveryNotes: payload.deliveryNotes || null,
      deliveryDate: payload.deliveryDate,
      deliveryWindowStart: slot.start,
      deliveryWindowEnd: slot.end,
      deliveryFeeCents,
      subtotalCents,
      totalCents,
      items: {
        create: orderItems
      }
    },
    include: {
      items: true
    }
  });

  const confirmation: OrderConfirmationDTO = {
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    fulfillmentMethod: order.fulfillmentMethod,
    deliveryDate: order.deliveryDate,
    deliveryWindowLabel: slot.label.split("•")[1]?.trim() ?? `${slot.start} - ${slot.end}`,
    subtotalCents: order.subtotalCents,
    deliveryFeeCents: order.deliveryFeeCents,
    totalCents: order.totalCents,
    paymentLabel: "Pay on delivery",
    serviceAreaNotice: settings.serviceAreaNotice,
    items: order.items.map((item) => ({
      productName: item.productNameSnapshot,
      sizeLabel: item.sizeLabelSnapshot,
      quantity: item.quantity,
      lineTotalCents: item.lineTotalCents
    }))
  };

  try {
    await sendOrderNotification(confirmation);
  } catch (error) {
    console.error("Order email notification failed", error);
  }

  return confirmation;
}

export async function getOrderConfirmation(orderNumber: string) {
  const [order, settings] = await Promise.all([
    prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true }
    }),
    getBusinessSettingsDTO()
  ]);

  if (!order) {
    return null;
  }

  return {
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    fulfillmentMethod: order.fulfillmentMethod,
    deliveryDate: order.deliveryDate,
    deliveryWindowLabel: `${order.deliveryWindowStart} - ${order.deliveryWindowEnd}`,
    subtotalCents: order.subtotalCents,
    deliveryFeeCents: order.deliveryFeeCents,
    totalCents: order.totalCents,
    paymentLabel: "Pay on delivery",
    serviceAreaNotice: settings.serviceAreaNotice,
    items: order.items.map((item) => ({
      productName: item.productNameSnapshot,
      sizeLabel: item.sizeLabelSnapshot,
      quantity: item.quantity,
      lineTotalCents: item.lineTotalCents
    }))
  } satisfies OrderConfirmationDTO;
}

export async function getAdminOrders() {
  return prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      fulfillmentMethod: true,
      customerName: true,
      customerPhone: true,
      customerEmail: true,
      addressLine1: true,
      addressLine2: true,
      city: true,
      deliveryNotes: true,
      deliveryDate: true,
      deliveryWindowStart: true,
      deliveryWindowEnd: true,
      deliveryFeeCents: true,
      subtotalCents: true,
      totalCents: true,
      status: true,
      items: {
        select: {
          id: true,
          productNameSnapshot: true,
          sizeLabelSnapshot: true,
          quantity: true,
          lineTotalCents: true
        }
      }
    }
  });
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  return prisma.order.update({
    where: { id },
    data: { status }
  });
}

export function formatOrderLineSummary(order: OrderConfirmationDTO) {
  return [
    `${order.orderNumber}`,
    `${order.customerName}`,
    `${order.deliveryDate} ${order.deliveryWindowLabel}`,
    formatCurrency(order.totalCents)
  ].join(" • ");
}
