# KR Interior360 — Technical Architecture & Integration Roadmap

## 1. Folder Structure (`src/`)
- `app/(public)/*`: Editorial public website routes dynamically themed per active tenant.
- `app/(auth)/*`: Demo workspace login (`/login`) and customer login (`/customer-login`).
- `app/(admin)/admin/*`: Complete business ERP/CRM shell with role-guarded navigation.
- `app/(customer)/customer/*`: Customer Project Portal synced with admin mutations.
- `app/super-admin/*`: KR Web Solution multi-tenant control plane.
- `components/`: Reusable UI primitives (`ui/`), layouts (`layout/`), tables (`tables/`), and shared widgets (`common/`).
- `features/`: Feature-scoped modules (`dashboard`, `crm`, `boq`, `customer-portal`, `website-cms`, `settings`, `super-admin`).
- `lib/`: Decimal-safe BOQ & finance calculations (`calculations/`), Zod schemas (`validators/`), formatters, and RBAC permission rules (`permissions/`).
- `services/mock/` & `hooks/useAppStore.tsx`: SSR-safe `localStorage` persistence (`kr_interior360_demo_store_v1`) + reactive React context.

## 2. Features Ready for FastAPI + PostgreSQL Integration
- Tenant-isolated domain schemas (`Tenant`, `Lead`, `Customer`, `SiteVisit`, `DesignVersion`, `Product`, `Material`, `BOQ`, `Quotation`, `Project`, `Task`, `SiteReport`, `PurchaseOrder`, `Invoice`, `Payment`, `Expense`, `Employee`).
- Pure calculation modules (`src/lib/calculations/boq.ts`, `finance.ts`) aligned with server-side validation models.
- Centralized mutation methods in `useAppStore.tsx` designed to swap `localStorage` commits for FastAPI `fetch` calls.

## 3. Intentionally Deferred External Integrations (Demo Boundaries)
- **Authentication & Authorization**: Currently simulated in-browser; production requires FastAPI JWT/OAuth2 + server-validated RBAC.
- **Payment Gateway**: Payments record simulated ledger entries only; Razorpay/Stripe webhooks deferred.
- **WhatsApp / Email Delivery**: Shows prepared message preview and external `wa.me` link without claiming automated delivery.
- **Live Maps & Geolocation**: Contact page displays an explicit studio location preview placeholder.
- **PDF Generation & Cloud Object Storage**: Uses browser print/PDF CSS (`window.print()`) and local/base64 image previews rather than S3/R2 buckets.
