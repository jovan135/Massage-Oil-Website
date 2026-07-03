import { z } from "zod";

export const checkoutSchema = z.object({
  fulfillmentMethod: z.enum(["DELIVERY", "PICKUP"]),
  customerName: z.string().min(2).max(80),
  customerPhone: z.string().min(7).max(30),
  customerEmail: z.string().email().optional().or(z.literal("")),
  addressLine1: z.string().max(120).optional().or(z.literal("")),
  addressLine2: z.string().max(120).optional().or(z.literal("")),
  city: z.string().max(80).optional().or(z.literal("")),
  deliveryNotes: z.string().max(300).optional().or(z.literal("")),
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  deliveryWindowStart: z.string().regex(/^\d{2}:\d{2}$/),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(24)
      })
    )
    .min(1)
}).superRefine((value, context) => {
  if (value.fulfillmentMethod === "DELIVERY") {
    if (!value.addressLine1 || value.addressLine1.trim().length < 5) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["addressLine1"],
        message: "Address line 1 is required for delivery."
      });
    }

    if (!value.city || value.city.trim().length < 2) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["city"],
        message: "Town / city is required for delivery."
      });
    }
  }
});

export const adminProductSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(100),
  description: z.string().min(10).max(500),
  image: z.string().url().optional().or(z.literal("")),
  active: z.boolean(),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        sizeLabel: z.string().min(2).max(40),
        priceCents: z.number().int().min(0),
        active: z.boolean(),
        sortOrder: z.number().int().min(0)
      })
    )
    .min(1)
});

export const adminSettingsSchema = z.object({
  businessName: z.string().min(2).max(80),
  businessEmail: z.string().email(),
  businessPhone: z.string().min(7).max(30),
  deliveryFeeCents: z.number().int().min(0),
  deliveryStartHour: z.number().int().min(0).max(22),
  deliveryEndHour: z.number().int().min(2).max(24),
  activeWeekdays: z.array(z.number().int().min(0).max(6)).min(1),
  serviceAreaNotice: z.string().min(10).max(300)
});
