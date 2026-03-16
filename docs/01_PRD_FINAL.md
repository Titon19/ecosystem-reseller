# PRD — Foodstocks Reseller Ecosystem WebApp

**Version:** 1.1
**Status:** Draft → Menunggu Approval
**Last Updated:** 2026-03-16
**Project Owner:** Foodstocks
**Project Lead:** PM

---

## 1. Executive Summary

Foodstocks Reseller Ecosystem adalah **platform B2B internal** berbasis web dashboard untuk mengelola seluruh lifecycle transaksi reseller — dari registrasi, pemesanan, pembayaran, fulfillment, hingga pengiriman — dalam satu sistem terpusat.

Sistem ini menggantikan proses manual berbasis WhatsApp dan spreadsheet yang saat ini digunakan untuk koordinasi reseller. Aplikasi berjalan di atas database internal sendiri, namun terintegrasi dengan sistem eksternal (Jubelio untuk katalog/stok/fulfillment, Midtrans untuk payment gateway).

---

## 2. Problem Statement

| # | Problem | Impact |
|---|---------|--------|
| 1 | Transaksi reseller tersebar di WhatsApp & spreadsheet | Data tidak terpusat, sulit dilacak, rawan human error |
| 2 | Tidak ada standarisasi alur order | Setiap reseller bisa memiliki flow berbeda, sulit di-scale |
| 3 | Pricing & tier management manual | Harga tidak konsisten, potensi kesalahan margin |
| 4 | Tidak ada visibility real-time terhadap stok, payment, shipment | Admin & reseller tidak tahu status aktual |
| 5 | Reporting & performa reseller sulit diukur | Keputusan bisnis tidak data-driven |

---

## 3. Goals & Success Metrics

### Goals

1. **Sentralisasi** — Semua transaksi reseller tercatat dalam satu sistem
2. **Standarisasi** — Alur order konsisten dari cart → checkout → payment → fulfillment → delivery
3. **Kontrol** — Admin memiliki kontrol penuh atas reseller, tier, pricing, order, payment, dan fulfillment
4. **Visibilitas** — Real-time monitoring payment, fulfillment, dan shipment
5. **Skalabilitas** — Fondasi modular untuk fitur masa depan (deposit, referral, multi-warehouse)

### Success Metrics (V1)

| Metric | Target |
|--------|--------|
| Reseller aktif menggunakan platform | 100% reseller approved bertransaksi via app |
| Order via platform vs manual | >90% order melalui app dalam 3 bulan post-launch |
| Waktu proses order (cart → fulfillment) | <24 jam untuk order PAID |
| Payment settlement rate | >95% pembayaran berhasil via gateway |
| Adopsi admin dashboard | Admin tidak lagi pakai spreadsheet untuk tracking order |

---

## 4. User Personas

### 4.1 Reseller

| Aspek | Detail |
|-------|--------|
| **Deskripsi** | Pemilik usaha yang membeli produk Foodstocks untuk dijual kembali |
| **Kebutuhan** | Melihat katalog & harga tier, order cepat, tracking order & pengiriman |
| **Pain Point** | Harus chat admin untuk order, tidak tahu stok real-time, status order tidak jelas |
| **Tier** | Bronze, Silver, Gold, Platinum (dinamis berdasarkan performa) |

### 4.2 Admin (Internal — Super Admin / Admin)

| Aspek | Detail |
|-------|--------|
| **Deskripsi** | Tim internal Foodstocks yang mengelola seluruh operasional reseller |
| **Kebutuhan** | Approve reseller, kelola katalog & pricing, monitor order, payment, fulfillment, shipment, process refund |
| **Pain Point** | Data tersebar, banyak manual work, sulit scale |

> **Catatan:** Tidak ada role Finance terpisah. Semua fungsi keuangan (monitoring payment, reconciliation, refund processing) ditangani oleh Admin.

---

## 5. Functional Requirements

### FR-01: Authentication & Access Control

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01.01 | Reseller dapat register akun baru | P0 |
| FR-01.02 | User dapat login dengan email & password | P0 |
| FR-01.03 | Sistem mendukung 2 account type: INTERNAL dan RESELLER | P0 |
| FR-01.04 | Role-based access control dengan tabel `Role`, `Permission`, `RolePermission` | P0 |
| FR-01.05 | Per-user permission override via `UserPermissionOverride` | P0 |
| FR-01.06 | Middleware authorization berbasis permission key, bukan hardcoded role | P0 |
| FR-01.07 | Session management dengan secure token | P0 |
| FR-01.08 | Logout dan invalidasi session | P0 |

### FR-02: Reseller Management

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-02.01 | Admin dapat melihat daftar semua reseller | P0 |
| FR-02.02 | Admin dapat approve / reject reseller pendaftaran baru | P0 |
| FR-02.03 | Admin dapat suspend reseller aktif | P0 |
| FR-02.04 | Admin dapat melihat & mengedit profil reseller | P0 |
| FR-02.05 | Admin dapat menambahkan notes dan rejected reason | P0 |
| FR-02.06 | Admin dapat menetapkan tier reseller | P0 |
| FR-02.07 | Sistem menyimpan riwayat perubahan tier (`ResellerTierHistory`) | P0 |
| FR-02.08 | Status reseller: PENDING → APPROVED / REJECTED, APPROVED → SUSPENDED | P0 |

### FR-03: Product Catalog & Pricing

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-03.01 | Admin dapat mengelola category (CRUD) | P0 |
| FR-03.02 | Admin dapat mengelola product group (CRUD) | P0 |
| FR-03.03 | Admin dapat mengelola product visibility (active/inactive) | P0 |
| FR-03.04 | Admin dapat mengelola enrichment data (slug, display name, description, image) | P0 |
| FR-03.05 | Admin dapat mengelola tier pricing per produk (`ProductTierPrice`) | P0 |
| FR-03.06 | Reseller melihat katalog produk yang active | P0 |
| FR-03.07 | Reseller dapat search & filter produk (category, product group, harga, stok) | P0 |
| FR-03.08 | Reseller melihat harga sesuai tier aktif mereka | P0 |
| FR-03.09 | Produk menggunakan data snapshot dari sistem eksternal (`externalProductId`, `sku`, `basePriceSnapshot`) | P0 |

### FR-04: Inventory Visibility

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-04.01 | Menampilkan `stockOnHand` dan `stockReserved` per produk | P0 |
| FR-04.02 | Menghitung `availableToSell` = stockOnHand - stockReserved | P0 |
| FR-04.03 | Membuat `InventoryReservation` saat item di-checkout | P0 |
| FR-04.04 | Melepas reservasi jika order expired/cancelled | P0 |
| FR-04.05 | Menerima sync stok dari sistem eksternal | P0 |
| FR-04.06 | Mencatat `StockMovement` untuk setiap perubahan stok | P0 |

### FR-05: Cart & Checkout

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-05.01 | Reseller dapat menambah produk ke cart | P0 |
| FR-05.02 | Reseller dapat mengubah qty item di cart | P0 |
| FR-05.03 | Reseller dapat memilih/deselect item di cart | P0 |
| FR-05.04 | Reseller dapat memilih alamat pengiriman dari daftar alamat | P0 |
| FR-05.05 | Sistem memilih shipping origin berdasarkan konfigurasi | P0 |
| FR-05.06 | Sistem mengambil opsi ongkir dari provider | P0 |
| FR-05.07 | Reseller memilih kurir/service | P0 |
| FR-05.08 | Opsi ongkir memiliki masa berlaku (`expiresAt`) | P0 |
| FR-05.09 | Reseller dapat menambahkan catatan order | P1 |
| FR-05.10 | Saat order dibuat, semua data di-snapshot (harga, alamat, ongkir, tier) | P0 |

### FR-06: Payment

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-06.01 | Sistem generate payment request ke Midtrans saat order dibuat | P0 |
| FR-06.02 | Mendukung channel: Bank Transfer, QRIS, E-Wallet, Credit Card, Convenience Store | P0 |
| FR-06.03 | Menyimpan `gatewayTransactionId`, `gatewayOrderId`, dan response data | P0 |
| FR-06.04 | Menerima dan memproses webhook dari Midtrans | P0 |
| FR-06.05 | Mencatat setiap event payment di `PaymentEvent` | P0 |
| FR-06.06 | Payment status: PENDING → PAID / FAILED / EXPIRED / CANCELLED | P0 |
| FR-06.07 | Payment PAID otomatis mengubah order status ke PAID | P0 |
| FR-06.08 | Payment EXPIRED otomatis mengubah order status ke EXPIRED | P0 |

### FR-07: Order Lifecycle

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-07.01 | Order dibuat dengan status `WAITING_PAYMENT` | P0 |
| FR-07.02 | Status lifecycle: WAITING_PAYMENT → PAID → SENT_TO_FULFILLMENT → PROCESSING → READY_TO_SHIP → SHIPPED → DELIVERED → COMPLETED | P0 |
| FR-07.03 | Status alternatif: CANCELLED, EXPIRED | P0 |
| FR-07.04 | Setiap transisi status mencatat timestamp (`paidAt`, `shippedAt`, dst.) | P0 |
| FR-07.05 | Transisi status dikontrol oleh role dan event sistem (bukan manual bebas) | P0 |
| FR-07.06 | Admin dapat melihat dan memfilter order berdasarkan status & tanggal | P0 |
| FR-07.07 | Reseller dapat melihat daftar order dan detail per order | P0 |
| FR-07.08 | `claimDeadlineAt` dihitung otomatis setelah DELIVERED | P1 |

### FR-08: Fulfillment & Shipment

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-08.01 | Order PAID dapat dikirim ke fulfillment provider (Jubelio/Manual) | P0 |
| FR-08.02 | Mencatat `FulfillmentSync` dengan status: PENDING → SENT → ACKNOWLEDGED / FAILED | P0 |
| FR-08.03 | Membuat entity `Shipment` setelah fulfillment acknowledged | P0 |
| FR-08.04 | Menyimpan tracking number / waybill number | P0 |
| FR-08.05 | Shipment lifecycle: PENDING → BOOKED → PICKED_UP → IN_TRANSIT → OUT_FOR_DELIVERY → DELIVERED / FAILED / RETURNED / CANCELLED | P0 |
| FR-08.06 | Mencatat `ShipmentEvent` untuk setiap update tracking | P0 |
| FR-08.07 | Mencatat `ShipmentSyncLog` untuk setiap sync dengan provider | P0 |
| FR-08.08 | Reseller dapat melihat status shipment dan tracking | P0 |
| FR-08.09 | Admin dapat monitor fulfillment sync status | P0 |

### FR-09: Admin Dashboard

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-09.01 | Dashboard overview: total order, revenue, pending actions | P0 |
| FR-09.02 | Manage reseller (list, detail, approve, reject, suspend) | P0 |
| FR-09.03 | Manage catalog (category, product group, product, visibility, pricing) | P0 |
| FR-09.04 | Manage order (list, filter, detail, status actions) | P0 |
| FR-09.05 | Monitor payment (list, status, detail, event log) | P0 |
| FR-09.06 | Monitor fulfillment sync (list, status, retry) | P0 |
| FR-09.07 | Monitor shipment tracking (list, status, detail) | P0 |
| FR-09.08 | Basic reporting: reseller performance, order summary | P1 |
| FR-09.09 | Process refund payout | P1 |

### FR-10: Address & Shipping Origin

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-10.01 | Reseller dapat menyimpan beberapa alamat pengiriman | P0 |
| FR-10.02 | Reseller dapat memilih alamat default | P0 |
| FR-10.03 | Admin dapat mengelola shipping origin | P0 |
| FR-10.04 | Shipping quote dihitung berdasarkan origin + destination + courier | P0 |

### FR-11: Claim & Refund (Foundation)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-11.01 | Reseller dapat submit claim untuk order DELIVERED | P1 |
| FR-11.02 | Claim memiliki issue type: WRONG_ITEM, DAMAGED_ITEM, SHORT_SHIPMENT, OVER_SHIPMENT, OTHER | P1 |
| FR-11.03 | Reseller dapat upload evidence per claim item | P1 |
| FR-11.04 | Admin dapat review claim (approve/reject) | P1 |
| FR-11.05 | Admin dapat menentukan resolusi: refund, reship, adjustment, no action | P1 |
| FR-11.06 | Claim lifecycle: SUBMITTED → UNDER_REVIEW → APPROVED / REJECTED → COMPLETED | P1 |
| FR-11.07 | Refund payout: PENDING → PAID / FAILED / CANCELLED | P1 |
| FR-11.08 | Data model dan backend disiapkan di V1, full UI bisa menyusul | P1 |

### FR-12: Metrics, Tier & Leaderboard (Foundation)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-12.01 | Tier pricing aktif di transaksi (harga berdasarkan tier reseller) | P0 |
| FR-12.02 | `ResellerMetricDaily` dihitung otomatis dari order data | P1 |
| FR-12.03 | Leaderboard period (daily/weekly/monthly) dengan ranking | P2 |
| FR-12.04 | Leaderboard result mencakup revenue, orders, items, claims, refunds | P2 |
| FR-12.05 | Admin dapat melihat leaderboard dan metrics di dashboard | P1 |
| FR-12.06 | Reseller dapat melihat tier mereka dan benefit-nya | P1 |

---

## 6. Non-Functional Requirements

| ID | Requirement | Detail |
|----|-------------|--------|
| NFR-01 | **Security** | Secure authentication, hashed passwords, HTTPS, CSRF protection |
| NFR-02 | **Authorization** | Permission-based, bukan hardcoded role. Middleware enforcement |
| NFR-03 | **Data Consistency** | Snapshot-based untuk order, pricing, address, shipping quote |
| NFR-04 | **Event Logging** | Payment events, shipment events, stock movements, fulfillment sync logs |
| NFR-05 | **Performance** | Halaman load <3 detik, API response <500ms untuk operasi standar |
| NFR-06 | **Scalability** | Arsitektur modular, siap untuk deposit (V2), referral (V3), multi-warehouse |
| NFR-07 | **Reliability** | Webhook idempotency, retry mechanism untuk fulfillment sync |
| NFR-08 | **Maintainability** | Business logic tidak hardcoded, konfigurasi dinamis via database |
| NFR-09 | **Responsive** | Desktop-first, responsive untuk tablet. Mobile bukan prioritas V1 |
| NFR-10 | **Audit Trail** | Setiap perubahan status tercatat dengan timestamp dan actor. Generic audit log dipertimbangkan |

---

## 7. System Boundaries & Integration

### 7.1 Internal App (Scope Sistem Ini)

```
┌────────────────────────────────────────────────────────┐
│                  Foodstocks Reseller App                │
├────────────────────────────────────────────────────────┤
│  Auth & RBAC          │  Reseller Management           │
│  Cart & Checkout      │  Order Management              │
│  Local Catalog Layer  │  Payment Processing            │
│  Inventory Visibility │  Claim & Refund                │
│  Address Management   │  Admin Dashboard & Reporting   │
│  Tier & Pricing       │  Metrics & Leaderboard         │
└────────────────────────────────────────────────────────┘
```

### 7.2 External Systems (Di Luar Scope, Integrasi Saja)

| Sistem | Fungsi | Arah Data |
|--------|--------|-----------|
| **Midtrans** | Payment gateway | App → Midtrans (create payment), Midtrans → App (webhook) |
| **Jubelio** | Product & inventory source | Jubelio → App (sync product, sync stock) |
| **Jubelio** | Fulfillment | App → Jubelio (push order), Jubelio → App (status update) |
| **Jubelio / Courier** | Shipment tracking | Provider → App (tracking webhook/polling) |
| **Shipping Rate API** | Ongkir calculation | App → API (get rates), API → App (rate options) |

### 7.3 Boundary Rules

1. App **tidak** mengelola stok gudang operasional — hanya menyimpan snapshot & reservasi
2. App **tidak** menjadi source of truth untuk produk master — hanya local catalog layer
3. App **tidak** memproses pembayaran langsung — semua melalui Midtrans gateway
4. App **tidak** mengatur pengiriman fisik — hanya tracking & monitoring
5. Payment gateway status adalah **single source of truth** untuk status pembayaran

---

## 8. Status Transition Maps

### 8.1 Order Status

```
                    ┌──────────┐
                    │ CANCELLED │
                    └──────────┘
                         ↑ (admin cancel / system)
                         │
┌─────────────────┐    ┌──┴──────────────────┐    ┌──────┐
│ WAITING_PAYMENT │───→│       PAID           │───→│ SENT_│
│                 │    └─────────────────────┘    │ TO_  │
└────────┬────────┘                                │FULFI-│
         │                                         │LLMENT│
         ↓                                         └──┬───┘
   ┌──────────┐                                       │
   │ EXPIRED  │                                       ↓
   └──────────┘                               ┌────────────┐
   (payment timeout)                           │ PROCESSING │
                                               └─────┬──────┘
                                                     │
                                                     ↓
                                            ┌──────────────┐
                                            │READY_TO_SHIP │
                                            └──────┬───────┘
                                                   │
                                                   ↓
                                             ┌──────────┐
                                             │ SHIPPED  │
                                             └─────┬────┘
                                                   │
                                                   ↓
                                            ┌───────────┐
                                            │ DELIVERED │
                                            └─────┬─────┘
                                                  │
                                                  ↓
                                            ┌───────────┐
                                            │ COMPLETED │
                                            └───────────┘
```

**Transition Rules:**

| From | To | Trigger | Actor |
|------|----|---------|-------|
| — | WAITING_PAYMENT | Order created from cart | System |
| WAITING_PAYMENT | PAID | Payment webhook: status = PAID | System (Gateway) |
| WAITING_PAYMENT | EXPIRED | Payment timeout | System (Gateway/Cron) |
| WAITING_PAYMENT | CANCELLED | Admin cancel / Reseller cancel | Admin / Reseller |
| PAID | SENT_TO_FULFILLMENT | Admin trigger / Auto after PAID | Admin / System |
| SENT_TO_FULFILLMENT | PROCESSING | Fulfillment provider acknowledged | System (Jubelio) |
| PROCESSING | READY_TO_SHIP | Fulfillment packed & ready | System (Jubelio) |
| READY_TO_SHIP | SHIPPED | Shipment booked, waybill generated | System (Jubelio) |
| SHIPPED | DELIVERED | Shipment tracking: delivered | System (Courier) |
| DELIVERED | COMPLETED | Auto after X days / Admin confirm | System / Admin |
| Any (pre-SHIPPED) | CANCELLED | Admin cancel with reason | Admin |

### 8.2 Payment Status

```
┌─────────┐     ┌──────┐
│ PENDING │────→│ PAID │────→ PARTIALLY_REFUNDED ────→ REFUNDED
└────┬────┘     └──────┘
     │
     ├───→ FAILED
     ├───→ EXPIRED
     └───→ CANCELLED
```

### 8.3 Fulfillment Sync Status

```
PENDING ───→ SENT ───→ ACKNOWLEDGED
                  └───→ FAILED (retry possible)

NOT_REQUIRED (for manual fulfillment)
```

### 8.4 Shipment Status

```
PENDING → BOOKED → PICKED_UP → IN_TRANSIT → OUT_FOR_DELIVERY → DELIVERED
                                                              └→ FAILED → RETURNED
                                          Any pre-DELIVERED → CANCELLED
```

### 8.5 Claim Status

```
SUBMITTED → UNDER_REVIEW → APPROVED → COMPLETED
                         → REJECTED
```

---

## 9. Data Architecture Overview

### 9.1 Entity Relationship (High-Level)

```
User ──────→ Role ──────→ RolePermission ──→ Permission
  │                                              ↑
  │                                    UserPermissionOverride
  │
  ├── Reseller ──→ ResellerTier
  │     │              │
  │     │         ResellerTierHistory
  │     │              │
  │     │         ProductTierPrice ──→ Product ──→ ProductGroup ──→ Category
  │     │
  │     ├── Order ──→ OrderItem
  │     │    │        OrderAddressSnapshot
  │     │    │
  │     │    ├── Payment ──→ PaymentEvent
  │     │    ├── FulfillmentSync
  │     │    ├── Shipment ──→ ShipmentEvent
  │     │    │                ShipmentSyncLog
  │     │    ├── Claim ──→ ClaimItem
  │     │    └── RefundPayout
  │     │
  │     └── ResellerMetricDaily
  │
  ├── Cart ──→ CartItem
  │            CartShippingOption
  │
  └── Address

ShippingOrigin (system-level)
LeaderboardPeriod ──→ LeaderboardResult
StockMovement ──→ Product
```

### 9.2 Snapshot Strategy

Data berikut di-**snapshot** saat order dibuat dan **tidak berubah** meskipun source data berubah:

| Entity | Snapshot Fields |
|--------|-----------------|
| OrderItem | `skuSnapshot`, `nameSnapshot`, `basePriceSnapshot`, `resellerPriceSnapshot`, `finalUnitPriceSnapshot`, `weightGramSnapshot`, dimensi |
| Order | `resellerNameSnapshot`, `pricingTierNameSnapshot`, shipping origin detail |
| OrderAddressSnapshot | Full address copy dari `Address` saat order dibuat |

---

## 10. Out of Scope (V1)

| Item | Alasan | Target |
|------|--------|--------|
| Deposit system | Kompleksitas tinggi, belum ada di schema | V2 |
| Referral system | Fitur growth, bukan operasional | V3 |
| Multi-warehouse | Saat ini single origin | Future |
| Mobile native app | Desktop-first, responsive web cukup untuk V1 | Future |
| Manual bank transfer + upload bukti | Schema mengikuti gateway-first approach | Evaluate |
| Full leaderboard UI untuk reseller | Backend ready, UI menyusul | V1.1 |
| Advanced analytics & reporting | Basic reporting cukup untuk V1 | V2 |
| Email/SMS notifications | Nice to have, bukan blocker | V1.1 |
| Generic audit log | Belum ada di schema, perlu tabel tambahan | V1.1 |
| Finance role terpisah | Admin menangani semua fungsi keuangan | Evaluate |

---

## 11. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Jubelio API downtime | Fulfillment & stok sync terganggu | Retry mechanism, fallback manual, sync log |
| Midtrans webhook failure | Payment status tidak update | Idempotent webhook handler, polling fallback |
| Stok mismatch (app vs gudang) | Overselling / underselling | Reservation system, periodic sync, alert |
| Reseller adoption rendah | Sistem tidak terpakai | UX sederhana, onboarding, training |
| Schema change mid-development | Rework significant | Lock scope & schema sebelum sprint dimulai |
| Admin overload (no finance role) | Admin harus handle semua termasuk keuangan | Dashboard & filter yang baik, permission override jika perlu delegate |

---

## 12. Assumptions & Constraints

### Assumptions

1. Semua reseller akan mengakses via web browser (Chrome, Safari, Firefox)
2. Admin menggunakan desktop
3. Jubelio API tersedia dan stabil untuk integrasi
4. Midtrans sandbox tersedia untuk testing
5. Satu shipping origin untuk V1
6. Admin menangani fungsi finance (payment monitoring, refund processing)

### Constraints

1. **Timeline**: Development tidak boleh dimulai sebelum dokumen Phase 1 selesai
2. **Payment**: Gateway-first, no manual transfer di V1
3. **Stok**: App bukan source of truth gudang, hanya snapshot + reservasi
4. **Produk**: Local catalog layer, master data dari sistem eksternal
5. **Role**: 3 role saja (Super Admin, Admin, Reseller) — tidak ada Finance terpisah

---

## 13. Keputusan yang Harus Diambil

| # | Keputusan | Opsi | Status |
|---|-----------|------|--------|
| D-01 | Schema direction | A: Ikut schema (gateway-first) / B: Brief lama (manual transfer) | ⬜ Pending |
| D-02 | Claim & Refund di V1 | A: Full UI + backend / B: Backend only, UI V1.1 | ⬜ Pending |
| D-03 | Leaderboard di V1 | A: Admin + Reseller UI / B: Admin only / C: Backend only | ⬜ Pending |
| D-04 | Audit log | A: Generic audit log di V1 / B: Event-specific saja / C: V1.1 | ⬜ Pending |
| D-05 | Email notification | A: V1 / B: V1.1 | ⬜ Pending |

---

## 14. Appendix

### A. Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16 + React 19 + TypeScript |
| UI Components | MUI 7 + TailwindCSS 4 |
| State Management | Redux Toolkit |
| Form & Validation | React Hook Form + Zod |
| Backend | TBD (Next.js API Routes / Separate Service) |
| Database | PostgreSQL |
| ORM | TBD (Prisma / Drizzle) |
| Payment Gateway | Midtrans |
| External Integration | Jubelio (catalog, inventory, fulfillment, shipment) |
| Hosting | TBD |

### B. Reference Documents

| # | Document | Status |
|---|----------|--------|
| 1 | Project Brief | ✅ [PROJECT_BRIEF.md](../PROJECT_BRIEF.md) |
| 2 | PRD Final | ✅ Dokumen ini |
| 3 | Scope MVP Lock | ⬜ Selanjutnya |
| 4 | Role & Permission Matrix | ⬜ Belum |
| 5 | User Flow Diagram | ⬜ Belum |
| 6 | Business Logic Document | ⬜ Belum |
| 7 | High-Level System Architecture | ⬜ Belum |

### C. Schema Reference

Type definitions lengkap tersedia di [`/types/schema.ts`](../types/schema.ts)
