export type CatalogVariant = {
  id: string;
  sizeLabel: string;
  priceCents: number;
  active: boolean;
};

export type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string | null;
  active: boolean;
  variants: CatalogVariant[];
};

export type BusinessSettingsDTO = {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  deliveryFeeCents: number;
  deliveryStartHour: number;
  deliveryEndHour: number;
  activeWeekdays: number[];
  serviceAreaNotice: string;
};

export type CheckoutItemInput = {
  productId: string;
  variantId: string;
  quantity: number;
};

export type CheckoutRequest = {
  fulfillmentMethod: "DELIVERY" | "PICKUP";
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  deliveryNotes?: string;
  deliveryDate: string;
  deliveryWindowStart: string;
  items: CheckoutItemInput[];
};

export type OrderConfirmationDTO = {
  orderNumber: string;
  customerName: string;
  fulfillmentMethod: "DELIVERY" | "PICKUP";
  deliveryDate: string;
  deliveryWindowLabel: string;
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  paymentLabel: string;
  serviceAreaNotice: string;
  items: Array<{
    productName: string;
    sizeLabel: string;
    quantity: number;
    lineTotalCents: number;
  }>;
};

export type AdminProductFormState = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  active: boolean;
  variants: Array<{
    id?: string;
    sizeLabel: string;
    priceCents: number;
    active: boolean;
    sortOrder: number;
  }>;
};

export type AdminSettingsFormState = BusinessSettingsDTO;
