import { CheckoutClient } from "@/components/checkout-client";
import { getBusinessSettingsDTO } from "@/lib/catalog";
import { getAvailableDeliverySlots } from "@/lib/delivery";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const settings = await getBusinessSettingsDTO();
  const deliverySlots = getAvailableDeliverySlots(settings);

  return (
    <section className="section">
      <div className="container">
        <CheckoutClient
          deliverySlots={deliverySlots}
          deliveryFeeCents={settings.deliveryFeeCents}
          serviceAreaNotice={settings.serviceAreaNotice}
          businessPhone={settings.businessPhone}
          businessEmail={settings.businessEmail}
        />
      </div>
    </section>
  );
}
