# PROJECT BRIEF

## Foodstocks Reseller Ecosystem WebApp

**Phase 1 — Product Strategy & Scope Definition**

| Field | Detail |
|-------|--------|
| Project Owner | Foodstocks |
| Project Lead | PM |
| Objective Phase 1 | Scope terkunci, business flow jelas, dan siap masuk UI/UX & development |

---

## 1. Background

Foodstocks akan membangun WebApp berbasis dashboard untuk mengelola ekosistem reseller secara terpusat.

Sistem ini adalah **platform B2B internal**, bukan marketplace publik, dan akan menjadi lapisan operasional untuk:

- Pengelolaan reseller
- Katalog produk reseller
- Cart & checkout
- Pembayaran
- Sinkronisasi fulfillment
- Tracking pengiriman
- Pelaporan performa reseller

Secara arsitektur, aplikasi ini menggunakan **database internal sendiri** untuk kebutuhan reseller app, namun tetap terhubung dengan sistem eksternal/operasional seperti **Jubelio** untuk katalog operasional, snapshot stok, fulfillment, dan shipment tracking.

---

## 2. Objective Sistem

Tujuan utama sistem adalah:

1. Memusatkan transaksi reseller dalam satu sistem
2. Mengurangi ketergantungan pada WhatsApp dan spreadsheet
3. Menstandarkan alur order reseller dari cart sampai pengiriman
4. Memberikan kontrol admin terhadap reseller, tier, pricing, dan order
5. Menyediakan monitoring pembayaran, fulfillment, dan shipment
6. Menyiapkan fondasi sistem yang modular dan scalable untuk pengembangan berikutnya

---

## 3. Model Transaksi V1

Untuk Phase 1, model transaksi yang mengikuti schema adalah:

- **Tidak menggunakan deposit system**
- Pembayaran dilakukan melalui **payment gateway**
- Payment model disiapkan berbasis **Midtrans**
- Channel pembayaran dapat mencakup:
  - Bank transfer
  - QRIS
  - E-wallet
  - Kartu
  - Convenience store
- Status pembayaran dikontrol melalui **gateway response dan webhook**
- Order hanya bisa lanjut ke proses fulfillment setelah pembayaran berstatus **PAID**

### Catatan Penting

> - Upload bukti transfer manual **tidak tercermin** di schema saat ini
> - Verifikasi manual pembayaran oleh admin juga **tidak menjadi flow utama** di schema
> - Jika bisnis tetap ingin manual transfer + upload bukti, maka **schema harus direvisi**

---

## 4. Scope MVP (Wajib Ada di V1)

### A. Authentication & Access Control

- Register reseller
- Login
- Internal user dan reseller user
- Role & permission system berbasis tabel:
  - `Role`
  - `Permission`
  - `RolePermission`
  - `UserPermissionOverride`
- Middleware authorization berbasis permission, bukan hardcoded role saja

> **Catatan:** Role seperti Super Admin, Admin, Finance, Reseller tetap bisa dipakai, tetapi implementasinya mengikuti tabel role dinamis di database.

### B. Reseller Management

- Approve / reject / suspend reseller
- Data profil reseller
- Status reseller
- Notes dan rejected reason
- Penetapan tier reseller aktif
- Riwayat tier reseller

### C. Product Catalog & Pricing

**Admin:**
- Kelola category
- Kelola product group
- Kelola product visibility di reseller app
- Kelola enrichment data produk:
  - Slug
  - Display name
  - Description
  - Image
- Kelola tier pricing per produk

**Reseller:**
- View katalog produk
- Search & filter produk
- Lihat detail produk
- Lihat harga berdasarkan tier reseller aktif

> **Catatan penting:** Product di app adalah **local catalog layer + snapshot** dari sistem eksternal. `externalProductId`, `sku`, `nameSnapshot`, `basePriceSnapshot` menunjukkan bahwa data operasional produk berasal dari sistem source, bukan full manual native product entry.

### D. Inventory Visibility

- Menampilkan snapshot stok produk
- Menampilkan availability yang bisa dijual (`availableToSell`)
- Menangani reservasi stok sementara saat cart/checkout
- Menyimpan log sinkronisasi stok

> **Catatan penting:**
> - App ini **bukan** sistem stock movement gudang utama
> - Stok operasional utama disinkronkan dari sistem eksternal/Jubelio
> - Reservasi di app dipakai agar item tidak langsung lepas selama proses checkout

### E. Cart & Checkout

- Add to cart
- Update qty cart
- Pilih alamat pengiriman
- Pilih origin pengiriman
- Ambil opsi ongkir
- Pilih kurir/service
- Simpan shipping option terpilih
- Buat order dari cart
- Simpan snapshot harga, produk, alamat, dan ongkir saat order dibuat

**Komponen utama di schema:**
- `Cart`
- `CartItem`
- `CartShippingOption`
- `InventoryReservation`
- `Order`
- `OrderItem`
- `OrderAddressSnapshot`

### F. Payment

- Generate payment untuk order
- Simpan data transaksi gateway
- Simpan payment status
- Simpan payment event/webhook log
- Menentukan order dapat lanjut proses atau tidak berdasarkan payment status

> **Catatan:**
> - Di schema, payment adalah **entity inti**, bukan lampiran bukti transfer
> - Gateway status harus menjadi **sumber kebenaran** pembayaran

### G. Order Lifecycle

Order lifecycle yang sesuai schema:

```
WAITING_PAYMENT → PAID → SENT_TO_FULFILLMENT → PROCESSING → READY_TO_SHIP → SHIPPED → DELIVERED → COMPLETED
```

**Status alternatif:**
- `CANCELLED`
- `EXPIRED`

> **Catatan:**
> - Tidak ada status `Draft`
> - Tidak ada status `Payment Uploaded`
> - Tidak ada status `Payment Confirmed`
> - Transition status harus dikontrol oleh role dan event sistem

### H. Fulfillment & Shipment

- Sinkronisasi order ke fulfillment provider
- Simpan status sinkronisasi fulfillment
- Simpan data shipment
- Simpan nomor resi / tracking number / waybill
- Tracking status pengiriman
- Simpan shipment event & shipment sync log

> **Catatan penting:** Schema memisahkan:
> - Order status
> - Fulfillment sync status
> - Shipment status
>
> Jadi UI/UX dan business logic **tidak boleh menyamakan** tiga hal ini.

### I. Admin Dashboard

- Manage reseller
- Approve reseller
- Manage category / product group / visibility / pricing
- Manage order
- Monitor payment
- Monitor fulfillment sync
- Monitor shipment tracking
- Filter order berdasarkan status dan tanggal
- Basic reporting reseller & order

### J. Address & Shipping Origin

- Reseller bisa menyimpan beberapa alamat
- Reseller bisa memilih alamat default
- Sistem memiliki shipping origin terpusat
- Shipping quote dihitung berdasarkan origin + destination + courier option

### K. Claim & Refund Foundation

Schema sudah menyiapkan:
- `Claim`
- `ClaimItem`
- `ClaimItemEvidence`
- `RefundPayout`

**Keputusan scope harus jelas:**
- Opsional masuk MVP UI, atau
- Disiapkan di backend/data model dulu, UI menyusul

> Kalau tidak dijelaskan dari sekarang, tim bakal bingung karena schema sudah menganggap modul ini ada.

### L. Metrics, Tier, dan Leaderboard Foundation

Schema juga sudah menyiapkan:
- `ResellerMetricDaily`
- `LeaderboardPeriod`
- `LeaderboardResult`
- `ResellerTier`
- `ResellerTierHistory`
- `ProductTierPrice`

**Jadi brief harus eksplisit bahwa:**
- Tier pricing **aktif di transaksi**
- Metrics & leaderboard bisa:
  - Masuk MVP admin reporting, atau
  - Hanya disiapkan di backend dulu tanpa full UI reseller

---

## 5. Business Logic Utama

### Pricing

- Harga reseller ditentukan berdasarkan **tier reseller aktif**
- Harga di-snapshot ke order item saat checkout
- Perubahan tier setelah order dibuat **tidak mengubah** harga order lama

### Inventory

- Availability produk mengikuti:
  - Snapshot stok eksternal
  - Allocated stock snapshot
  - Reserved stock di app
- App menggunakan `InventoryReservation` saat cart/checkout
- Pengurangan stok gudang aktual **tidak menjadi source of truth lokal**, karena mengikuti sinkronisasi eksternal

### Shipping

- Ongkir dihitung saat checkout dan disimpan sebagai shipping option
- Opsi ongkir punya masa berlaku (`expiresAt`)
- **Total order = subtotal - diskon + biaya kirim**

### Payment

- Order dimulai dari `WAITING_PAYMENT`
- Payment berhasil mengubah order ke `PAID`
- Hanya order `PAID` yang boleh dikirim ke fulfillment

### Fulfillment

- Setelah pembayaran valid, order dapat dikirim ke fulfillment provider
- Status sinkronisasi fulfillment dicatat **terpisah** dari order status

### Shipment

- Shipment memiliki **lifecycle sendiri**
- Tracking event disimpan **terpisah** dari order status

### Logging

- Schema saat ini mendukung log/event spesifik untuk:
  - Payment
  - Shipment
  - Sync inventory
- **Belum ada generic audit log** untuk semua perubahan entity
- Jika ingin seluruh perubahan status/order/tier/admin action terekam universal, perlu **tabel audit log tambahan**

---

## 6. Deliverables Phase 1

Sebelum development dimulai, tim harus menyiapkan:

| # | Deliverable | Status |
|---|-------------|--------|
| 1 | PRD final berdasarkan brief ini | ⬜ Belum |
| 2 | Scope MVP lock document | ⬜ Belum |
| 3 | Role & permission matrix | ⬜ Belum |
| 4 | User flow diagram (Reseller, Admin, Finance/Internal) | ⬜ Belum |
| 5 | Business logic document detail | ⬜ Belum |
| 6 | Status transition map (order, payment, fulfillment, shipment, claim) | ⬜ Belum |
| 7 | High-level system architecture draft | ⬜ Belum |
| 8 | Integration boundary document | ⬜ Belum |

> **Development tidak boleh dimulai sebelum dokumen inti selesai dan disetujui.**

---

## 7. Technical Direction (High Level)

Aplikasi akan berbentuk **web-based application** dengan pendekatan **responsive, desktop-first**.

### Struktur Minimal

```
┌──────────────────┐
│  Frontend Web App │  ← Next.js + React + MUI + Redux
├──────────────────┤
│   Backend API     │  ← API Layer
├──────────────────┤
│ PostgreSQL Database│  ← Internal DB
├──────────────────┤
│ Payment Gateway   │  ← Midtrans
├──────────────────┤
│ External Ops Layer│  ← Jubelio / Fulfillment / Shipment
└──────────────────┘
```

### Integrasi Utama (dari Schema)

| Sistem | Fungsi |
|--------|--------|
| **Midtrans** | Payment gateway |
| **Jubelio / External Source** | Product snapshot, inventory snapshot, fulfillment, shipment data |

### Harus Modular & Scalable Untuk

- Deposit system (V2)
- Referral system (V3)
- Multi warehouse (future)
- Deeper analytics & leaderboard usage

---

## 8. Non-Functional Requirement

- Secure authentication
- Role-based access control
- Permission-based authorization
- Basic event logging
- Clean relational database structure
- Scalability-oriented architecture
- Tidak hardcode business logic
- Snapshot-based data consistency untuk order, pricing, address, dan shipment quote

---

## 9. Exit Criteria Phase 1

Phase 1 dinyatakan selesai jika:

- [x] Scope MVP terkunci
- [x] Boundary antara app internal vs sistem eksternal sudah jelas
- [x] Flow order, payment, fulfillment, dan shipment tidak ambigu
- [x] Business logic terdokumentasi
- [x] Module yang sudah ada di schema tetapi belum masuk MVP ditandai jelas sebagai **foundation only**
- [x] Tim siap masuk ke UI/UX dan development sprint

---

## 10. Keputusan Strategis yang Harus Diambil

### Opsi A — Tetap Ikut Schema Sekarang ✅

Berarti:
- Payment gateway aktif
- No upload bukti transfer manual
- Stok pakai sync/reservation
- Order status pakai lifecycle schema

### Opsi B — Tetap Ikut Brief Lama

Berarti schema harus dirombak pada:
- Payment
- Order status
- Kemungkinan audit log
- Kemungkinan stok & fulfillment behavior

---

## Current Technical State

> Bagian ini mendeskripsikan kondisi codebase saat ini untuk referensi tim.

| Aspek | Status |
|-------|--------|
| **Framework** | Next.js 16.1.6 + React 19.2.3 + TypeScript |
| **UI Library** | MUI 7.3.9 + TailwindCSS 4 |
| **State Management** | Redux Toolkit 2.11.2 |
| **Form & Validation** | React Hook Form 7.71.2 + Zod 4.3.6 |
| **Backend API** | ❌ Belum ada (semua data mock di localStorage) |
| **Database / ORM** | ❌ Belum ada (schema sudah ada di TypeScript types) |
| **Authentication** | Mock login via localStorage |
| **Payment Integration** | ❌ Belum terintegrasi Midtrans |
| **External Integration** | ❌ Belum terintegrasi Jubelio |
| **Pages Reseller** | ✅ 16 halaman sudah dibuat (catalog, cart, checkout, orders, dll) |
| **Pages Admin** | ✅ 14 halaman sudah dibuat (dashboard, catalog, orders, resellers, dll) |
| **Components** | ✅ Layout, UI, Claim components |
| **Type Definitions** | ✅ Lengkap di `/types/schema.ts` |
| **Mock/Seed Data** | ✅ Lengkap di `/utils/seed.ts` |
