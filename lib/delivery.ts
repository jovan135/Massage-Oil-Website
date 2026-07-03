import { BusinessSettingsDTO } from "@/lib/types";

export const DELIVERY_WINDOW_HOURS = 2;
export const MIN_LEAD_HOURS = 24;

export type DeliverySlot = {
  date: string;
  start: string;
  end: string;
  label: string;
};

export function parseWeekdays(value: string): number[] {
  return value
    .split(",")
    .map((entry) => Number(entry.trim()))
    .filter((entry) => Number.isInteger(entry) && entry >= 0 && entry <= 6);
}

export function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function toSettingsDTO(settings: {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  deliveryFeeCents: number;
  deliveryStartHour: number;
  deliveryEndHour: number;
  activeWeekdays: string;
  serviceAreaNotice: string;
}): BusinessSettingsDTO {
  return {
    businessName: settings.businessName,
    businessEmail: settings.businessEmail,
    businessPhone: settings.businessPhone,
    deliveryFeeCents: settings.deliveryFeeCents,
    deliveryStartHour: settings.deliveryStartHour,
    deliveryEndHour: settings.deliveryEndHour,
    activeWeekdays: parseWeekdays(settings.activeWeekdays),
    serviceAreaNotice: settings.serviceAreaNotice
  };
}

export function formatTimeLabel(hour: number) {
  const date = new Date(Date.UTC(2025, 0, 1, hour, 0, 0));
  return new Intl.DateTimeFormat("en-TT", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC"
  }).format(date);
}

export function getLeadThreshold(now = new Date()) {
  return new Date(now.getTime() + MIN_LEAD_HOURS * 60 * 60 * 1000);
}

export function getAvailableDeliverySlots(
  settings: BusinessSettingsDTO,
  now = new Date(),
  daysToShow = 10
): DeliverySlot[] {
  const slots: DeliverySlot[] = [];
  const threshold = getLeadThreshold(now);

  for (let dayOffset = 0; dayOffset < daysToShow; dayOffset += 1) {
    const current = new Date(now);
    current.setHours(0, 0, 0, 0);
    current.setDate(current.getDate() + dayOffset);

    if (!settings.activeWeekdays.includes(current.getDay())) {
      continue;
    }

    for (
      let hour = settings.deliveryStartHour;
      hour < settings.deliveryEndHour;
      hour += DELIVERY_WINDOW_HOURS
    ) {
      const start = new Date(current);
      start.setHours(hour, 0, 0, 0);

      const end = new Date(start);
      end.setHours(end.getHours() + DELIVERY_WINDOW_HOURS);

      if (start.getTime() < threshold.getTime()) {
        continue;
      }

      const date = formatLocalDate(start);
      const startLabel = formatTimeLabel(hour);
      const endLabel = formatTimeLabel(end.getHours());

      slots.push({
        date,
        start: `${String(hour).padStart(2, "0")}:00`,
        end: `${String(end.getHours()).padStart(2, "0")}:00`,
        label: `${date} • ${startLabel} - ${endLabel}`
      });
    }
  }

  return slots;
}

export function isValidDeliverySelection(
  settings: BusinessSettingsDTO,
  deliveryDate: string,
  deliveryWindowStart: string,
  now = new Date()
) {
  return getAvailableDeliverySlots(settings, now).some(
    (slot) => slot.date === deliveryDate && slot.start === deliveryWindowStart
  );
}
