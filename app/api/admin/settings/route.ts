import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { getBusinessSettingsDTO } from "@/lib/catalog";
import { adminSettingsSchema } from "@/lib/validation";

export async function GET() {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  return NextResponse.json({ settings: await getBusinessSettingsDTO() });
}

export async function PUT(request: Request) {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const payload = adminSettingsSchema.parse(await request.json());

    if (payload.deliveryEndHour <= payload.deliveryStartHour) {
      return NextResponse.json(
        { error: "Delivery end hour must be later than start hour." },
        { status: 400 }
      );
    }

    if ((payload.deliveryEndHour - payload.deliveryStartHour) % 2 !== 0) {
      return NextResponse.json(
        { error: "Delivery hours must create full 2-hour windows." },
        { status: 400 }
      );
    }

    await prisma.businessSettings.update({
      where: { id: "default" },
      data: {
        businessName: payload.businessName,
        businessEmail: payload.businessEmail,
        businessPhone: payload.businessPhone,
        deliveryFeeCents: payload.deliveryFeeCents,
        deliveryStartHour: payload.deliveryStartHour,
        deliveryEndHour: payload.deliveryEndHour,
        activeWeekdays: payload.activeWeekdays.join(","),
        serviceAreaNotice: payload.serviceAreaNotice
      }
    });

    return NextResponse.json({ settings: await getBusinessSettingsDTO() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update settings.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
