# KR Interior360 — Frontend SaaS Demonstration
"One Platform. Every Stage of Your Interior Business."

Developed by **KR Web Solution**.

## Overview

KR Interior360 is a multi-tenant, frontend-only interactive SaaS demonstration built with Next.js App Router, React, TypeScript, Tailwind CSS, Recharts, TanStack Table, React Hook Form, Zod, and Framer Motion.

All four interfaces share a single typed mock data layer persisted in browser `localStorage`:
1. **Public Interior Company Website** (`/`, `/services`, `/products`, `/projects`, `/book-consultation`, etc.)
2. **Interior Business Admin Dashboard** (`/admin/*`)
3. **Customer Project Portal** (`/customer/*`)
4. **KR Web Solution Super Admin Console** (`/super-admin/*`)

## Setup Instructions

```bash
cd Frontend_ui
npm install
npm run dev
```

Open `http://localhost:3000`.

### Build & Verification Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Demo Tenants
- **Heaven Interiors** (`heaven-interiors`) — Residential Interiors and UPVC Products · Erode, Tamil Nadu (Modern Organic Luxury default)
- **Urban Modular Studio** (`urban-modular`) — Modular Kitchen and Furniture · Coimbatore, Tamil Nadu
- **Apex Commercial Interiors** (`apex-commercial`) — Commercial Interior Design · Bengaluru, Karnataka

## Demo Accounts (`/login`)
All demo accounts use password `demo1234` (simulated local session; click any role card on `/login` for instant sign-in):
- **Company Owner**: `owner@heaveninteriors.demo`
- **Administrator**: `admin@heaveninteriors.demo`
- **Sales Executive**: `sales@heaveninteriors.demo`
- **Interior Designer**: `design@heaveninteriors.demo`
- **Project Manager**: `pm@heaveninteriors.demo`
- **Accountant**: `accounts@heaveninteriors.demo`
- **Customer**: `arun.kumar@customer.demo` (or select customer on `/customer-login`)
- **KR Super Admin**: `superadmin@krwebsolution.demo`

## End-to-End Customer-to-Project Demo Flow
1. Visit `/book-consultation` (click **Fill Arun Kumar Demo** or enter 2BHK Coimbatore ₹5,00,000 details) and submit.
2. Open `/admin/leads` to see Arun Kumar's enquiry, update status, and click **Convert to Customer**.
3. Schedule a visit in `/admin/site-visits`, record dimensions in `/admin/measurements`, and upload a 3D concept in `/admin/design-approvals`.
4. Build a BOQ in `/admin/boq` (or click **Load ₹4.5L 2BHK Preset**) and click **Generate Quotation**.
5. Switch to `/customer/quotations` (select Arun Kumar) and click **Accept Quotation**, and approve designs in `/customer/design-approvals`.
6. Return to `/admin/quotations/[id]` and click **Convert to Project** (creates project + 40% advance invoice).
7. Record advance payment in `/admin/payments`, upload site photos in `/admin/site-reports` or `/admin/projects/[id]`, and click **Complete Handover**.
8. Use **Reset Demo Data** in the Admin header to restart cleanly.
