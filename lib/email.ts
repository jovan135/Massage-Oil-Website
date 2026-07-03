import nodemailer from "nodemailer";
import { OrderConfirmationDTO } from "@/lib/types";

function hasSmtpConfig() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? "587"),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

export async function sendOrderNotification(order: OrderConfirmationDTO) {
  if (!hasSmtpConfig()) {
    console.info("SMTP not configured. Skipping email send for order", order.orderNumber);
    return;
  }

  const transporter = createTransporter();
  const businessEmail = process.env.BUSINESS_EMAIL ?? process.env.SMTP_FROM ?? "orders@example.com";
  const from = process.env.SMTP_FROM ?? businessEmail;
  const orderLines = order.items
    .map((item) => `- ${item.productName} (${item.sizeLabel}) x${item.quantity}`)
    .join("\n");

  await transporter.sendMail({
    from,
    to: businessEmail,
    subject: `New order ${order.orderNumber}`,
    text: [
      `Customer: ${order.customerName}`,
      `Delivery: ${order.deliveryDate} ${order.deliveryWindowLabel}`,
      `Items:`,
      orderLines,
      `Total: TTD ${(order.totalCents / 100).toFixed(2)}`,
      "",
      "Payment is due on delivery."
    ].join("\n")
  });

  if (!order.customerName) {
    return;
  }
}
