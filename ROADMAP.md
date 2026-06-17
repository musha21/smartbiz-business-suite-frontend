# SmartBiz Project Roadmap 🚀

This document outlines the planned features, technical improvements, and long-term vision for the SmartBiz SaaS platform.

## 📍 Phase 1: Core Stability & UX Enhancements (Short-term)
*Focus: Polishing existing features and improving user experience.*

### Frontend (Owner & Admin Web)
- [x] **Dark Mode Support**: Implement a system-wide dark mode toggle using Tailwind/MUI. (COMPLETED)
- [x] **Onboarding Walkthrough**: Add a guided tour for new business owners to set up their profile and first product. (COMPLETED)
- [x] **Mobile Responsiveness**: Audit all screens for 100% mobile compatibility. (COMPLETED)

- [x] **Data Export**: Allow exporting Reports (Sales, Expenses) to CSV and Excel. (COMPLETED)
- [x] **Skeleton Loading States**: Replace generic spinners with contextual skeleton screens for dashboards, tables, and cards. (COMPLETED)
- [x] **Settings Page**: Build out the full `/settings` page (currently a placeholder) with business preferences, tax settings, and invoice defaults. (COMPLETED)
- [x] **Global Search (Navbar)**: Wire up the navbar search input into a functional command palette / quick finder for products, customers, and invoices. (COMPLETED)
- [x] **Notification Center**: Add a bell icon dropdown in the navbar for real-time alerts (low stock, unpaid invoices, system messages). (COMPLETED — UI shell with mock data, wire to WebSocket/polling)
- [x] **Empty State Illustrations**: Replace text-only empty states with branded illustrations and clear CTAs across all list pages. (COMPLETED)
- [x] **Breadcrumb Navigation**: Add breadcrumbs to detail pages (e.g., Customer Details, Invoice Details, Supplier Details) for easier way-finding. (COMPLETED)
- [x] **Bulk Actions in Data Tables**: Enable multi-select checkboxes with bulk archive, delete, and export actions on all list views. (COMPLETED — UI implemented; requires backend batch endpoints)
- [x] **Keyboard Shortcuts & Hotkeys**: Add shortcuts for POS (e.g., `F1` search, `F2` checkout) and global `Cmd/Ctrl+K` command palette. (COMPLETED — global Cmd+K + route shortcuts)
- [ ] **Pagination & Infinite Scroll**: Implement server-side pagination or virtualized lists for large datasets (Products, Invoices, Customers). (NEEDS BACKEND)
- [x] **Page Transition Animations**: Add subtle route-level fade/slide transitions for smoother navigation. (COMPLETED)
- [x] **Offline Network Indicator**: Show a toast/banner when the app detects loss of internet connectivity. (COMPLETED)
- [x] **Floating Action Button (Mobile)**: Add a mobile-optimized FAB for primary actions on list screens (e.g., add product, create invoice). (COMPLETED)
- [x] **Print-Optimized Styles**: Create dedicated print media queries for invoices, reports, and receipts. (COMPLETED)
- [x] **Data Density Toggle**: Allow users to switch between compact and comfortable row heights in data tables. (COMPLETED)
- [x] **Subscription Integration**: Fetch and display admin-created plans for guest visitors. (COMPLETED)
- [x] **Informational Pricing**: Show features and pricing without forcing selection until login. (COMPLETED)
- [x] **Dark Aesthetic & Animations**: Implement premium dark theme with Dala-style scroll reveals. (COMPLETED)
- [ ] **SEO Optimization**: Add meta tags, Open Graph (OG) tags for social media previews, and Sitemap generation.
- [ ] **Dynamic Social Proof System**: Implement an admin-editable "Trusted by" logo loop and testimonial management system.
    - [ ] Backend: PartnerLogo Entity & CRUD APIs
    - [ ] Admin UI: Logo Management Dashboard (Upload/Toggle/Reorder)
    - [ ] Landing Page: Dynamic Logo Loop Integration
- [ ] **Advanced FAQ Section**: Searchable accordion for pre-sale questions (Billing, Security, Support).
- [ ] **Contact & Support**: Functional lead-capture form and optional live chat integration (e.g., Tawk.to).

### Authentication
- [ ] **Google Sign-In (OAuth 2.0)**: Add "Sign in with Google" option on login/register pages. Backend: integrate Google OAuth2 token verification, auto-create user on first login, link existing accounts by email. Frontend: Google sign-in button, token exchange flow, and account linking UI.

### PayHere Payment Integration
- [x] **Payment Service API Client**: Create `payment.service.js` with checkout initiation and status polling.
- [x] **Checkout Modal**: Build `CheckoutModal` with plan summary, cycle toggle, and auto-submit PayHere form.
- [x] **Payment Success Page**: Create `/payment/success` route that polls order status and confirms activation.
- [x] **Payment Cancel Page**: Create `/payment/cancel` route with retry CTA back to subscription page.
- [x] **OwnerSubscription Upgrade Button**: Wire "Upgrade" button on non-active plans to open CheckoutModal.
- [x] **Route Wiring**: Add `/payment/success` and `/payment/cancel` to `App.jsx` owner routes.

### Subscription Improvements
- [x] **Self-Service Upgrade/Downgrade**: Let owners request or upgrade plans directly from the pricing page with a confirmation modal showing what changes. (COMPLETED — PayHere checkout modal)
- [x] **Usage vs Limits Progress Bars**: Show usage gauges (e.g., "142/200 products") inline on PricingCards and the subscription page. (COMPLETED)
- [x] **Plan Comparison Table**: Side-by-side feature comparison toggle view below the pricing cards. (COMPLETED)
- [x] **Upgrade Nudge Banner**: When usage hits 80%+ of a plan limit, show an upgrade prompt on the dashboard. (COMPLETED)
- [x] **PricingCard Enhancements**: Add "Most Popular" badge, yearly savings indicator ("Save 20%"), and feature checklist beyond limits. (COMPLETED)
- [x] **Billing History Page**: List past subscription payments with downloadable receipts/invoices. (COMPLETED — route `/billing`, API placeholder `/payments/history`)
- [x] **Free Trial Flow**: Auto-assign a trial tier on signup with countdown and conversion prompts. (COMPLETED — trial banner on Dashboard with days-left countdown + upgrade CTA)
- [x] **Cancellation & Downgrade Flow**: Graceful cancel with retention offers and "what you'll lose" summary. (COMPLETED — `CancelPlanModal` with retention offer + loss summary)
- [x] **Renewal Reminder Toasts**: 7-day and 1-day warnings before subscription expiry. (COMPLETED — auto toast on Dashboard when expires within 7 days, clickable to subscription)
- [ ] **Admin Subscription Analytics**: MRR, churn rate, plan distribution chart, revenue trends on admin dashboard.
- [ ] **Bulk Plan Assignment (Admin)**: Assign plans to multiple businesses at once from admin panel.
- [ ] **Admin Expiry Alerts Table**: Show businesses about to expire in a filterable table for proactive outreach.

### Backend & API
- [ ] **API Documentation**: Integrate Swagger/OpenAPI for better developer onboarding.
- [x] **Comprehensive Error Handling**: Standardize API error responses across all modules. (COMPLETED)
- [x] **Unit Testing**: Achieve 60%+ code coverage for core business logic. (SETUP COMPLETED)


---

## 🚀 Phase 2: Intelligence & Advanced Features (Mid-term)
*Focus: Adding value through AI and deeper business integration.*

### Smart Features
- [x] **AI-Driven Inventory Alerts**: Notify users when stock is predicted to run out based on sales velocity.
- [x] **Sales Forecasting**: Simple linear regression models to predict next month's revenue.
- [x] **Automated Expense Categorization**: Use NLP to categorize expenses from descriptions.

### Business Tools
- [x] **Multi-Currency Support**: Support for international sales and currency conversion.
- [x] **Batch/Expiry Management**: Track products by batch numbers and expiry dates (critical for FMCG/Pharma).
- [x] **Advanced Permissions**: Granular RBAC (Role-Based Access Control) for employee accounts.

---

## 🌐 Phase 3: Ecosystem & Scale (Long-term)
*Focus: Expanding the platform's reach and robustness.*

### Platform Expansion
- [ ] **Mobile App (React Native)**: Native companion app for owners to track sales on the go.
- [ ] **Offline Mode**: Local caching and synchronization for POS operations in low-connectivity areas.
- [ ] **Third-party Integrations**: Sync with popular accounting software (QuickBooks, Xero).

### Infrastructure
- [ ] **Global CDN**: Optimized asset delivery for international users.
- [ ] **Multi-Region Deployment**: Scale the backend across multiple regions for low latency.
- [ ] **Enhanced Security Audit**: Implement 2FA and session management audits.

---

## ✅ Completed Milestones
- [x] Initial Multi-tenant Architecture
- [x] Core Inventory Management
- [x] Basic Invoicing & PDF Generation
- [x] Admin Governance Portal
- [x] Premium Landing Page & Guest Pricing
