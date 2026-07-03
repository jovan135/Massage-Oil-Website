import { describe, expect, it } from "vitest";
import { getAvailableDeliverySlots, isValidDeliverySelection } from "@/lib/delivery";
import { BusinessSettingsDTO } from "@/lib/types";

const settings: BusinessSettingsDTO = {
  businessName: "Lush Flow Oils",
  businessEmail: "orders@example.com",
  businessPhone: "+1 (868) 555-0142",
  deliveryFeeCents: 2500,
  deliveryStartHour: 10,
  deliveryEndHour: 18,
  activeWeekdays: [1, 2, 3, 4, 5, 6],
  serviceAreaNotice: "Standard service area only."
};

describe("delivery slot generation", () => {
  it("enforces a minimum 24-hour lead time", () => {
    const now = new Date("2026-04-05T12:00:00-04:00");
    const slots = getAvailableDeliverySlots(settings, now, 3);

    expect(slots.some((slot) => slot.date === "2026-04-06" && slot.start === "10:00")).toBe(false);
    expect(slots.some((slot) => slot.date === "2026-04-06" && slot.start === "14:00")).toBe(true);
  });

  it("rejects days that are not enabled", () => {
    const now = new Date("2026-04-05T07:00:00-04:00");
    const sundayClosed = { ...settings, activeWeekdays: [1, 2, 3, 4, 5] };
    const slots = getAvailableDeliverySlots(sundayClosed, now, 2);

    expect(slots.some((slot) => slot.date === "2026-04-05")).toBe(false);
  });

  it("validates selected slots against generated availability", () => {
    const now = new Date("2026-04-05T12:00:00-04:00");

    expect(isValidDeliverySelection(settings, "2026-04-07", "10:00", now)).toBe(true);
    expect(isValidDeliverySelection(settings, "2026-04-06", "10:00", now)).toBe(false);
  });
});
