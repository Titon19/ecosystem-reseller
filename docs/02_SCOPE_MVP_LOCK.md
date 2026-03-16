# Scope MVP Lock Document

## Foodstocks Reseller Ecosystem WebApp — V1

**Version:** 1.1
**Status:** Draft → Menunggu Approval
**Last Updated:** 2026-03-16
**Depends On:** [01_PRD_FINAL.md](01_PRD_FINAL.md)

---

## 1. Tujuan Dokumen

Dokumen ini menjadi **kontrak scope** antara Product, Engineering, dan Stakeholder. Setelah dokumen ini di-approve:

- Fitur yang masuk **MVP (V1)** wajib dikerjakan sebelum launch
- Fitur yang masuk **Foundation** disiapkan di data model/backend, tapi belum ada full UI
- Fitur yang masuk **Deferred** tidak dikerjakan sama sekali di V1
- **Tidak ada penambahan scope** tanpa change request formal

---

## 2. Scope Classification

| Label | Arti | Implikasi |
|-------|------|-----------|
| **MVP** | Wajib ada di V1, blocking launch | Full backend + full UI |
| **Foundation** | Data model & backend ready, UI minimal/belum ada | Tabel di DB ada, API mungkin ada, UI belum prioritas |
| **Deferred** | Tidak dikerjakan di V1 | Tidak masuk sprint, tidak ada tabel/API/UI |

---

## 3. Module Scope Matrix

### A. Authentication & Access Control — `MVP`

| Feature | Scope | Notes |
|---------|-------|-------|
| Register reseller | MVP | Form register → status PENDING |
| Login (email + password) | MVP | Internal & Reseller user |
| Session management (token) | MVP | Secure, invalidasi saat logout |
| Logout | MVP | — |
| Tabel `Role` | MVP | Dynamic roles dari DB |
| Tabel `Permission` | MVP | Permission keys per module + action |
| Tabel `RolePermission` | MVP | Mapping role ↔ permission |
| Tabel `UserPermissionOverride` | MVP | Per-user override (allow/deny) |
| Middleware authorization by permission | MVP | Bukan hardcoded role check |
| Default roles: Super Admin, Admin, Reseller | MVP | Seeded saat deploy |
| Password reset | Deferred | V1.1 |
| OAuth / SSO | Deferred | Future |

### B. Reseller Management — `MVP`

| Feature | Scope | Notes |
|---------|-------|-------|
| List reseller (admin) | MVP | Filter by status, search |
| Reseller detail (admin) | MVP | Profil, status, tier, notes |
| Approve reseller | MVP | PENDING → APPROVED |
| Reject reseller + reason | MVP | PENDING → REJECTED |
| Suspend reseller | MVP | APPROVED → SUSPENDED |
| Edit reseller notes | MVP | — |
| Assign tier ke reseller | MVP | Simpan di `currentTierId` |
| Riwayat tier (`ResellerTierHistory`) | MVP | Auto-create saat tier berubah |
| Reseller self-service profil | MVP | View & edit profil sendiri |
| Reactivate suspended reseller | MVP | SUSPENDED → APPROVED |

### C. Product Catalog & Pricing — `MVP`

| Feature | Scope | Notes |
|---------|-------|-------|
| CRUD Category (admin) | MVP | — |
| CRUD Product Group (admin) | MVP | Linked to category |
| CRUD Product enrichment (admin) | MVP | Slug, display name, description, image |
| Product visibility toggle (admin) | MVP | `isActive` |
| Tier pricing per product (admin) | MVP | `ProductTierPrice` CRUD |
| Reseller: view catalog | MVP | Active products only |
| Reseller: search & filter | MVP | Category, product group, price range, stock |
| Reseller: product detail | MVP | Harga sesuai tier |
| Reseller: pagination & sorting | MVP | — |
| Product sync dari eksternal | Foundation | Data model ready, sync mechanism TBD |
| Bulk import/update product | Deferred | V1.1 |

### D. Inventory Visibility — `MVP`

| Feature | Scope | Notes |
|---------|-------|-------|
| Display `stockOnHand` & `stockReserved` | MVP | Per product |
| Calculate `availableToSell` | MVP | stockOnHand - stockReserved |
| `InventoryReservation` saat checkout | MVP | Reserve stock, release on cancel/expire |
| `StockMovement` logging | MVP | Setiap perubahan stok tercatat |
| Sync stok dari eksternal | Foundation | Tabel ready, sync mechanism TBD |
| Stock alert (low stock warning) | Deferred | V1.1 |

### E. Cart & Checkout — `MVP`

| Feature | Scope | Notes |
|---------|-------|-------|
| Add to cart | MVP | — |
| Update qty | MVP | — |
| Remove item | MVP | — |
| Select/deselect item | MVP | Checkbox per item |
| Pilih alamat pengiriman | MVP | Dari daftar alamat reseller |
| Pilih shipping origin | MVP | System-configured origin |
| Get shipping options | MVP | Dari shipping rate API |
| Pilih kurir/service | MVP | Simpan di `CartShippingOption` |
| Shipping option expiry | MVP | `expiresAt`, refresh jika expired |
| Order note | MVP | — |
| Create order (snapshot semua data) | MVP | Harga, alamat, ongkir, tier |
| Multi-origin checkout | Deferred | V1 = single origin |

### F. Payment — `MVP`

| Feature | Scope | Notes |
|---------|-------|-------|
| Generate payment ke Midtrans | MVP | Saat order dibuat |
| Channel: Bank Transfer | MVP | — |
| Channel: QRIS | MVP | — |
| Channel: E-Wallet (GoPay, ShopeePay) | MVP | — |
| Channel: Credit Card | MVP | — |
| Channel: Convenience Store | MVP | — |
| Webhook handler Midtrans | MVP | Idempotent |
| `PaymentEvent` logging | MVP | Setiap webhook dicatat |
| Payment status update → order status | MVP | Auto-transition |
| Payment expiry → order expired | MVP | Auto-transition |
| Redirect URL / payment page | MVP | Midtrans snap/redirect |
| Manual transfer + upload bukti | Deferred | Tidak ada di schema V1 |
| Admin manual payment verification | Deferred | Tidak ada di schema V1 |

### G. Order Lifecycle — `MVP`

| Feature | Scope | Notes |
|---------|-------|-------|
| Order creation (WAITING_PAYMENT) | MVP | — |
| Full status lifecycle | MVP | Per transition map di PRD |
| Timestamp per status change | MVP | `paidAt`, `shippedAt`, dll |
| Role-based status transition control | MVP | Siapa boleh trigger apa |
| Reseller: order list & detail | MVP | — |
| Admin: order list, filter, detail | MVP | Filter by status, date, reseller |
| Admin: manual status action (where applicable) | MVP | e.g., cancel order |
| `claimDeadlineAt` calculation | Foundation | Set otomatis setelah DELIVERED |
| Order export (CSV/Excel) | Deferred | V1.1 |

### H. Fulfillment & Shipment — `MVP`

| Feature | Scope | Notes |
|---------|-------|-------|
| Push order ke fulfillment provider | MVP | Jubelio / Manual |
| `FulfillmentSync` status tracking | MVP | PENDING → SENT → ACKNOWLEDGED / FAILED |
| Retry failed fulfillment sync | MVP | Admin trigger |
| Create `Shipment` entity | MVP | After fulfillment acknowledged |
| Store tracking number / waybill | MVP | — |
| Shipment status lifecycle | MVP | Full lifecycle per PRD |
| `ShipmentEvent` logging | MVP | Per tracking update |
| `ShipmentSyncLog` | MVP | Per sync dengan provider |
| Reseller: view shipment & tracking | MVP | — |
| Admin: monitor fulfillment & shipment | MVP | — |
| Auto-complete order setelah DELIVERED + X hari | Foundation | Logic ready, auto-trigger TBD |

### I. Admin Dashboard — `MVP`

| Feature | Scope | Notes |
|---------|-------|-------|
| Dashboard overview (summary cards) | MVP | Orders, revenue, pending actions |
| Reseller management pages | MVP | — |
| Catalog management pages | MVP | — |
| Order management pages | MVP | — |
| Payment monitoring pages | MVP | Admin handles semua fungsi keuangan |
| Fulfillment monitoring pages | MVP | — |
| Shipment monitoring pages | MVP | — |
| Refund processing | MVP | Admin process refund payout |
| Basic reporting (reseller & order) | MVP | Summary level, bukan deep analytics |
| Advanced analytics | Deferred | V2 |

### J. Address & Shipping Origin — `MVP`

| Feature | Scope | Notes |
|---------|-------|-------|
| Reseller: CRUD addresses | MVP | — |
| Reseller: set default address | MVP | — |
| Admin: manage shipping origin | MVP | — |
| Shipping rate calculation | MVP | Origin + destination + courier |
| Multi-origin / multi-warehouse | Deferred | Future |

### K. Claim & Refund — `Foundation`

| Feature | Scope | Notes |
|---------|-------|-------|
| Tabel `Claim`, `ClaimItem`, `ClaimItemEvidence` | Foundation | DB ready |
| Tabel `RefundPayout` | Foundation | DB ready |
| API endpoints claim CRUD | Foundation | Backend ready |
| API endpoints refund processing | Foundation | Backend ready |
| Reseller UI: submit claim | Foundation | Komponen sudah ada, perlu polish |
| Reseller UI: claim list & detail | Foundation | — |
| Admin UI: review & resolve claim | Foundation | — |
| Admin UI: process refund payout | Foundation | — |
| Claim evidence file upload (storage) | Deferred | V1.1 — butuh file storage setup |

> **Keputusan:** Claim & Refund masuk **Foundation** — data model dan backend API disiapkan di V1. UI komponen sudah ada di codebase (ClaimableItemCard, ClaimEvidenceUploader, dll). Full flow bisa diaktifkan di V1.1 tanpa perubahan schema.

### L. Metrics, Tier & Leaderboard — `Mixed`

| Feature | Scope | Notes |
|---------|-------|-------|
| Tier pricing aktif di transaksi | **MVP** | Harga berdasarkan tier reseller |
| Tier management (admin CRUD) | **MVP** | — |
| Reseller: view tier & benefit | **MVP** | — |
| `ResellerMetricDaily` calculation | **Foundation** | Tabel ready, cron/job TBD |
| Admin: basic metrics view | **Foundation** | — |
| `LeaderboardPeriod` & `LeaderboardResult` | **Foundation** | Tabel ready |
| Reseller: leaderboard UI | **Deferred** | V1.1 |
| Tier auto-upgrade/downgrade berdasarkan metrics | **Deferred** | V2 — butuh evaluation engine |

---

## 4. Scope Summary

### By Classification

| Classification | Module Count | Detail |
|----------------|-------------|--------|
| **MVP** | 10 modules | Auth, Reseller Mgmt, Catalog, Inventory, Cart, Payment, Order, Fulfillment, Admin Dashboard, Address |
| **Foundation** | 3 modules | Claim & Refund, Metrics, Leaderboard |
| **Deferred** | 6 items | Deposit, Referral, Multi-warehouse, Mobile app, Manual transfer, Advanced analytics |

### Feature Count by Priority

| Priority | Count | Contoh |
|----------|-------|--------|
| MVP (must launch) | ~75 features | Login, cart, checkout, payment, order lifecycle |
| Foundation (backend ready) | ~15 features | Claim API, metrics calculation, leaderboard tables |
| Deferred (not in V1) | ~12 features | Deposit, referral, bulk import, OAuth |

---

## 5. Integration Scope

| Integration | V1 Scope | Notes |
|-------------|----------|-------|
| **Midtrans** | MVP | Full payment flow: create, webhook, status |
| **Jubelio — Product Sync** | Foundation | Data model ready, sync mechanism TBD |
| **Jubelio — Inventory Sync** | Foundation | Data model ready, sync mechanism TBD |
| **Jubelio — Fulfillment** | MVP | Push order, receive acknowledgment |
| **Jubelio — Shipment** | MVP | Receive tracking updates |
| **Shipping Rate API** | MVP | Get courier options & rates |
| **File Storage (S3/equivalent)** | Deferred | Untuk claim evidence, product images |
| **Email/SMS Provider** | Deferred | V1.1 |

---

## 6. Database Scope

### Tables — MVP (wajib ada saat launch)

```
Role, Permission, RolePermission, UserPermissionOverride
User
Reseller, ResellerTier, ResellerTierHistory
Category, ProductGroup, Product, ProductTierPrice
Cart, CartItem, CartShippingOption
Order, OrderItem, OrderAddressSnapshot
Payment, PaymentEvent
FulfillmentSync
Shipment, ShipmentEvent, ShipmentSyncLog
Address, ShippingOrigin
StockMovement
```

### Tables — Foundation (ada di DB, belum full UI)

```
Claim, ClaimItem, ClaimItemEvidence
RefundPayout
ResellerMetricDaily
LeaderboardPeriod, LeaderboardResult
```

### Tables — Not in V1 (belum dibuat)

```
AuditLog (generic) — dipertimbangkan untuk V1.1
Deposit, DepositTransaction — V2
Referral, ReferralReward — V3
```

---

## 7. UI Pages Scope

### Reseller Pages — MVP

| Page | Route | Status di Codebase |
|------|-------|--------------------|
| Login | `/login` | ✅ Ada |
| Register | `/register` | ✅ Ada (stub) |
| Dashboard | `/dashboard` | ✅ Ada |
| Catalog | `/catalog` | ✅ Ada |
| Product Detail | `/catalog/[id]` | ✅ Ada |
| Cart | `/cart` | ✅ Ada |
| Checkout | `/checkout` | ✅ Ada |
| Orders | `/orders` | ✅ Ada |
| Order Detail | `/orders/[id]` | ✅ Ada |
| Payments | `/payments` | ✅ Ada |
| Shipments | `/shipments` | ✅ Ada |
| Addresses | `/addresses` | ✅ Ada |
| Profile | `/profile` | ✅ Ada |
| Change Password | `/profile/change-password` | ✅ Ada |
| Tier & Benefits | `/tier` | ✅ Ada |

### Reseller Pages — Foundation (ada tapi belum prioritas polish)

| Page | Route | Status di Codebase |
|------|-------|--------------------|
| Claims | `/claims` | ✅ Ada |
| Claim Detail | `/claims/[id]` | ✅ Ada |
| Create Claim | `/claims/create` | ✅ Ada |
| Refunds | `/refunds` | ✅ Ada |
| Refund Detail | `/refunds/[id]` | ✅ Ada |
| Leaderboard | `/leaderboard` | ✅ Ada |

### Admin Pages — MVP

| Page | Route | Status di Codebase |
|------|-------|--------------------|
| Dashboard | `/admin/dashboard` | ✅ Ada |
| Catalog Management | `/admin/catalog` | ✅ Ada |
| Product Detail/Edit | `/admin/catalog/[id]` | ✅ Ada |
| Orders | `/admin/orders` | ✅ Ada |
| Order Detail | `/admin/orders/[id]` | ✅ Ada |
| Payments | `/admin/payments` | ✅ Ada |
| Shipments | `/admin/shipments` | ✅ Ada |
| Resellers | `/admin/resellers` | ✅ Ada |
| Reseller Detail | `/admin/resellers/[id]` | ✅ Ada |
| Create Reseller | `/admin/resellers/create` | ✅ Ada |
| Tiers | `/admin/tiers` | ✅ Ada |
| Tier Detail/Edit | `/admin/tiers/[id]` | ✅ Ada |
| Create Tier | `/admin/tiers/create` | ✅ Ada |
| Profile | `/admin/profile` | ✅ Ada |

### Admin Pages — Foundation

| Page | Route | Status di Codebase |
|------|-------|--------------------|
| Claims | `/admin/claims` | ✅ Ada |
| Claim Detail | `/admin/claims/[id]` | ✅ Ada |
| Refunds | `/admin/refunds` | ✅ Ada |
| Refund Detail | `/admin/refunds/[id]` | ✅ Ada |
| Leaderboard | `/admin/leaderboard` | ✅ Ada |

---

## 8. Excluded Explicitly

Berikut ini **secara tegas TIDAK masuk V1** dan tidak boleh dikerjakan tanpa change request:

| Item | Alasan |
|------|--------|
| Deposit / top-up system | Belum ada di schema, kompleksitas tinggi |
| Referral / affiliate system | Growth feature, bukan operasional core |
| Multi-warehouse | V1 = single shipping origin |
| Mobile native app | Web responsive cukup |
| Manual bank transfer + upload bukti | Schema mengikuti gateway-first |
| Admin manual payment verification | Tidak ada di flow V1 |
| OAuth / SSO | Email + password cukup untuk V1 |
| Email / SMS notifications | Nice to have, bukan blocker |
| Generic audit log | Event-specific log cukup untuk V1 |
| Tier auto-upgrade/downgrade | Manual assign cukup untuk V1 |
| Bulk product import | Manual CRUD cukup untuk V1 |
| CSV/Excel export | V1.1 |
| Finance role terpisah | Admin handle semua fungsi keuangan |

---

## 9. Change Request Process

Setelah dokumen ini di-approve, perubahan scope hanya bisa dilakukan melalui:

1. **Requester** mengajukan change request tertulis dengan justifikasi
2. **PM** mengevaluasi impact terhadap timeline dan resource
3. **Stakeholder** approve/reject
4. Jika approved, dokumen ini di-update dan versi dinaikkan

---

## 10. Sign-off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Project Owner | | | ⬜ |
| Project Lead (PM) | | | ⬜ |
| Tech Lead | | | ⬜ |
| Design Lead | | | ⬜ |

> **Dokumen ini menjadi binding setelah semua pihak sign-off.**
