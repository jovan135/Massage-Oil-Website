# Massage Oil Distribution

A mobile-friendly Next.js storefront and admin panel for a massage oil delivery business. Customers can browse products, select sizes and pricing, choose a delivery slot that respects a strict 24-hour lead time, and place cash-on-delivery orders. Staff can sign in to manage products, pricing, delivery settings, and order status.

## Stack

- Next.js App Router with TypeScript
- Prisma with PostgreSQL for local and Vercel deployments
- Simple cookie-based admin authentication
- Nodemailer for business order notifications
- Vitest for utility-level tests

## Features

- Public homepage and catalog
- Guest checkout with cart persistence in local storage
- Delivery slot selection with a minimum 24-hour notice
- Order confirmation screen with pay-on-delivery instructions
- Admin login and dashboard
- Product, variant, delivery setting, and order status management

## Local setup

1. Install Node.js 20+ and npm.
2. Create a PostgreSQL database.
3. Copy `.env.example` to `.env` and set `DATABASE_URL`.
4. Install dependencies with `npm install`.
5. Generate the Prisma client with `npm run prisma:generate`.
6. Create the database schema with `npx prisma migrate dev --name init`.
7. Seed sample data with `npm run prisma:seed`.
8. Start the app with `npm run dev`.

## Default admin credentials

- Username: value from `ADMIN_USERNAME`
- Password: value from `ADMIN_PASSWORD`

Change both values in `.env` before deploying.

## Email notifications

If SMTP environment variables are configured, the app sends a business notification email when a new order is created. If SMTP is not configured, the order is still created and the app logs that email sending was skipped.

## Vercel preview deployment

This app is ready for Vercel once these pieces are in place:

- A Vercel project connected to this folder
- A PostgreSQL database reachable from Vercel
- Environment variables set in Vercel:
  - `DATABASE_URL`
  - `BUSINESS_NAME`
  - `BUSINESS_EMAIL`
  - `BUSINESS_PHONE`
  - `ADMIN_USERNAME`
  - `ADMIN_PASSWORD`
  - `SMTP_HOST`
  - `SMTP_PORT`
  - `SMTP_USER`
  - `SMTP_PASS`
  - `SMTP_FROM`

Recommended flow:

1. Create a Vercel Postgres database or use Neon/Supabase.
2. Add the database `DATABASE_URL` to Vercel project settings.
3. Deploy the project from Git or the Vercel CLI.
4. Run Prisma migrations against the preview/production database before testing checkout.

Because this machine currently does not have Node.js, npm, or the Vercel CLI installed, deployment could not be executed directly from this environment.

## Verification

Planned verification commands once Node is installed:

- `npm install`
- `npm run prisma:generate`
- `npx prisma migrate dev --name init`
- `npm run prisma:seed`
- `npm run test`
- `npm run build`
