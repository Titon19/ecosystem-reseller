# Role & Permission Matrix

## Foodstocks Reseller Ecosystem WebApp — V1

**Version:** 1.1
**Status:** Draft → Menunggu Approval
**Last Updated:** 2026-03-16
**Depends On:** [01_PRD_FINAL.md](01_PRD_FINAL.md), [02_SCOPE_MVP_LOCK.md](02_SCOPE_MVP_LOCK.md)

---

## 1. Prinsip Dasar

1. **Permission-based, bukan role-based** — Authorization check selalu mengecek permission key, bukan nama role
2. **Role = kumpulan permission** — Role hanya shortcut untuk assign sekumpulan permission ke user
3. **User override bisa menimpa role** — `UserPermissionOverride` bisa ALLOW atau DENY per user, menimpa permission dari role-nya
4. **Deny wins** — Jika ada conflict antara role permission (ALLOW) dan user override (DENY), maka DENY menang
5. **System roles tidak bisa dihapus** — Role dengan `isSystem: true` tidak bisa di-delete, hanya di-edit permission-nya
6. **Middleware enforcement** — Setiap API endpoint dan halaman dicek permission-nya di middleware

---

## 2. Default Roles

| Role Code | Role Name | Account Type | isSystem | Deskripsi |
|-----------|-----------|-------------|----------|-----------|
| `SUPER_ADMIN` | Super Admin | INTERNAL | true | Full access ke seluruh sistem. Manage roles, permissions, users. |
| `ADMIN` | Admin | INTERNAL | true | Operasional harian: reseller, catalog, order, payment, fulfillment, shipment, refund. |
| `RESELLER` | Reseller | RESELLER | true | Akses reseller app: catalog, cart, order, shipment tracking. |

> **Catatan:** Tidak ada role Finance terpisah. Semua fungsi keuangan (payment monitoring, refund processing, revenue reporting) ditangani oleh Admin.

---

## 3. Permission Keys

### Naming Convention

```
{module}.{action}

module  = auth | reseller | catalog | inventory | cart | order | payment |
          fulfillment | shipment | claim | refund | tier | leaderboard |
          metric | address | shipping_origin | role | permission | user | dashboard

action  = view | list | create | update | delete | approve | reject |
          suspend | reactivate | cancel | retry | process | export |
          manage | assign | override
```

### 3.1 Authentication & User Management

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 1 | `user.list` | Lihat daftar user |
| 2 | `user.view` | Lihat detail user |
| 3 | `user.create` | Buat user baru (internal) |
| 4 | `user.update` | Edit user |
| 5 | `user.delete` | Nonaktifkan user |
| 6 | `role.list` | Lihat daftar role |
| 7 | `role.view` | Lihat detail role & permission-nya |
| 8 | `role.create` | Buat role baru |
| 9 | `role.update` | Edit role (nama, permission assignment) |
| 10 | `role.delete` | Hapus role (non-system only) |
| 11 | `permission.list` | Lihat daftar permission |
| 12 | `permission.override` | Buat/edit UserPermissionOverride |

### 3.2 Reseller Management

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 13 | `reseller.list` | Lihat daftar reseller |
| 14 | `reseller.view` | Lihat detail reseller |
| 15 | `reseller.create` | Buat reseller (admin-initiated) |
| 16 | `reseller.update` | Edit profil & notes reseller |
| 17 | `reseller.approve` | Approve reseller PENDING |
| 18 | `reseller.reject` | Reject reseller PENDING |
| 19 | `reseller.suspend` | Suspend reseller APPROVED |
| 20 | `reseller.reactivate` | Reactivate reseller SUSPENDED |
| 21 | `reseller.assign_tier` | Assign/ubah tier reseller |

### 3.3 Catalog & Pricing

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 22 | `catalog.category.list` | Lihat daftar category |
| 23 | `catalog.category.create` | Buat category |
| 24 | `catalog.category.update` | Edit category |
| 25 | `catalog.category.delete` | Hapus/nonaktifkan category |
| 26 | `catalog.product_group.list` | Lihat daftar product group |
| 27 | `catalog.product_group.create` | Buat product group |
| 28 | `catalog.product_group.update` | Edit product group |
| 29 | `catalog.product_group.delete` | Hapus/nonaktifkan product group |
| 30 | `catalog.product.list` | Lihat daftar product (admin view — semua termasuk inactive) |
| 31 | `catalog.product.view` | Lihat detail product (admin view) |
| 32 | `catalog.product.create` | Buat product |
| 33 | `catalog.product.update` | Edit product enrichment & visibility |
| 34 | `catalog.product.delete` | Hapus/nonaktifkan product |
| 35 | `catalog.tier_price.manage` | CRUD tier pricing per product |
| 36 | `catalog.browse` | Browse catalog (reseller view — active products, harga sesuai tier) |
| 37 | `catalog.product.detail` | Lihat detail product (reseller view) |

### 3.4 Inventory

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 38 | `inventory.view` | Lihat stok produk |
| 39 | `inventory.adjustment` | Manual stock adjustment |
| 40 | `inventory.sync` | Trigger sync stok dari eksternal |
| 41 | `inventory.movement.list` | Lihat log stock movement |

### 3.5 Cart & Checkout

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 42 | `cart.manage` | Add, update, remove cart items (own cart) |
| 43 | `checkout.create_order` | Buat order dari cart |
| 44 | `checkout.get_shipping_rates` | Ambil opsi ongkir |

### 3.6 Order

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 45 | `order.list` | Lihat daftar order (admin: semua, reseller: milik sendiri) |
| 46 | `order.view` | Lihat detail order |
| 47 | `order.cancel` | Cancel order (sebelum SHIPPED) |
| 48 | `order.send_to_fulfillment` | Trigger kirim order ke fulfillment |
| 49 | `order.update_status` | Update status order secara manual (admin) |
| 50 | `order.list_all` | Lihat semua order dari semua reseller |

### 3.7 Payment

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 51 | `payment.list` | Lihat daftar payment (admin: semua, reseller: milik sendiri) |
| 52 | `payment.view` | Lihat detail payment |
| 53 | `payment.create` | Generate payment untuk order |
| 54 | `payment.list_all` | Lihat semua payment dari semua reseller |
| 55 | `payment.event.list` | Lihat payment event/webhook log |

### 3.8 Fulfillment

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 56 | `fulfillment.list` | Lihat daftar fulfillment sync |
| 57 | `fulfillment.view` | Lihat detail fulfillment sync |
| 58 | `fulfillment.retry` | Retry failed fulfillment sync |

### 3.9 Shipment

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 59 | `shipment.list` | Lihat daftar shipment (admin: semua, reseller: milik sendiri) |
| 60 | `shipment.view` | Lihat detail shipment & tracking |
| 61 | `shipment.list_all` | Lihat semua shipment dari semua reseller |
| 62 | `shipment.update` | Update shipment data secara manual |
| 63 | `shipment.event.list` | Lihat shipment events |

### 3.10 Claim & Refund (Foundation)

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 64 | `claim.list` | Lihat daftar claim (admin: semua, reseller: milik sendiri) |
| 65 | `claim.view` | Lihat detail claim |
| 66 | `claim.create` | Submit claim baru (reseller) |
| 67 | `claim.review` | Review claim: approve/reject (admin) |
| 68 | `claim.list_all` | Lihat semua claim dari semua reseller |
| 69 | `refund.list` | Lihat daftar refund |
| 70 | `refund.view` | Lihat detail refund |
| 71 | `refund.process` | Process refund payout |
| 72 | `refund.list_all` | Lihat semua refund dari semua reseller |

### 3.11 Tier Management

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 73 | `tier.list` | Lihat daftar tier |
| 74 | `tier.view` | Lihat detail tier |
| 75 | `tier.create` | Buat tier baru |
| 76 | `tier.update` | Edit tier |
| 77 | `tier.delete` | Hapus/nonaktifkan tier |

### 3.12 Leaderboard & Metrics (Foundation)

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 78 | `leaderboard.view` | Lihat leaderboard |
| 79 | `leaderboard.manage` | Manage leaderboard period (create, finalize, cancel) |
| 80 | `metric.view` | Lihat reseller metrics |
| 81 | `metric.view_all` | Lihat metrics semua reseller |

### 3.13 Address & Shipping Origin

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 82 | `address.manage` | CRUD alamat sendiri (reseller) |
| 83 | `shipping_origin.list` | Lihat daftar shipping origin |
| 84 | `shipping_origin.manage` | CRUD shipping origin (admin) |

### 3.14 Dashboard & Reporting

| # | Permission Key | Deskripsi |
|---|---------------|-----------|
| 85 | `dashboard.admin` | Akses admin dashboard |
| 86 | `dashboard.reseller` | Akses reseller dashboard |
| 87 | `report.order` | Lihat order reporting |
| 88 | `report.reseller` | Lihat reseller performance report |
| 89 | `report.payment` | Lihat payment/revenue report |

---

## 4. Role ↔ Permission Matrix

### Legend

| Symbol | Arti |
|--------|------|
| ✅ | ALLOW — Role memiliki permission ini |
| ❌ | DENY — Role tidak memiliki permission ini |
| 🔒 | Scope limited — hanya data milik sendiri |

### 4.1 Authentication & User Management

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `user.list` | ✅ | ❌ | ❌ |
| `user.view` | ✅ | ❌ | ❌ |
| `user.create` | ✅ | ❌ | ❌ |
| `user.update` | ✅ | ❌ | ❌ |
| `user.delete` | ✅ | ❌ | ❌ |
| `role.list` | ✅ | ❌ | ❌ |
| `role.view` | ✅ | ❌ | ❌ |
| `role.create` | ✅ | ❌ | ❌ |
| `role.update` | ✅ | ❌ | ❌ |
| `role.delete` | ✅ | ❌ | ❌ |
| `permission.list` | ✅ | ❌ | ❌ |
| `permission.override` | ✅ | ❌ | ❌ |

### 4.2 Reseller Management

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `reseller.list` | ✅ | ✅ | ❌ |
| `reseller.view` | ✅ | ✅ | ❌ |
| `reseller.create` | ✅ | ✅ | ❌ |
| `reseller.update` | ✅ | ✅ | ❌ |
| `reseller.approve` | ✅ | ✅ | ❌ |
| `reseller.reject` | ✅ | ✅ | ❌ |
| `reseller.suspend` | ✅ | ✅ | ❌ |
| `reseller.reactivate` | ✅ | ✅ | ❌ |
| `reseller.assign_tier` | ✅ | ✅ | ❌ |

### 4.3 Catalog & Pricing

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `catalog.category.list` | ✅ | ✅ | ❌ |
| `catalog.category.create` | ✅ | ✅ | ❌ |
| `catalog.category.update` | ✅ | ✅ | ❌ |
| `catalog.category.delete` | ✅ | ✅ | ❌ |
| `catalog.product_group.list` | ✅ | ✅ | ❌ |
| `catalog.product_group.create` | ✅ | ✅ | ❌ |
| `catalog.product_group.update` | ✅ | ✅ | ❌ |
| `catalog.product_group.delete` | ✅ | ✅ | ❌ |
| `catalog.product.list` | ✅ | ✅ | ❌ |
| `catalog.product.view` | ✅ | ✅ | ❌ |
| `catalog.product.create` | ✅ | ✅ | ❌ |
| `catalog.product.update` | ✅ | ✅ | ❌ |
| `catalog.product.delete` | ✅ | ✅ | ❌ |
| `catalog.tier_price.manage` | ✅ | ✅ | ❌ |
| `catalog.browse` | ✅ | ✅ | ✅ |
| `catalog.product.detail` | ✅ | ✅ | ✅ |

### 4.4 Inventory

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `inventory.view` | ✅ | ✅ | ❌ |
| `inventory.adjustment` | ✅ | ✅ | ❌ |
| `inventory.sync` | ✅ | ✅ | ❌ |
| `inventory.movement.list` | ✅ | ✅ | ❌ |

### 4.5 Cart & Checkout

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `cart.manage` | ❌ | ❌ | ✅ 🔒 |
| `checkout.create_order` | ❌ | ❌ | ✅ 🔒 |
| `checkout.get_shipping_rates` | ❌ | ❌ | ✅ |

### 4.6 Order

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `order.list` | ✅ | ✅ | ✅ 🔒 |
| `order.view` | ✅ | ✅ | ✅ 🔒 |
| `order.cancel` | ✅ | ✅ | ✅ 🔒 |
| `order.send_to_fulfillment` | ✅ | ✅ | ❌ |
| `order.update_status` | ✅ | ✅ | ❌ |
| `order.list_all` | ✅ | ✅ | ❌ |

### 4.7 Payment

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `payment.list` | ✅ | ✅ | ✅ 🔒 |
| `payment.view` | ✅ | ✅ | ✅ 🔒 |
| `payment.create` | ❌ | ❌ | ✅ 🔒 |
| `payment.list_all` | ✅ | ✅ | ❌ |
| `payment.event.list` | ✅ | ✅ | ❌ |

### 4.8 Fulfillment

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `fulfillment.list` | ✅ | ✅ | ❌ |
| `fulfillment.view` | ✅ | ✅ | ❌ |
| `fulfillment.retry` | ✅ | ✅ | ❌ |

### 4.9 Shipment

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `shipment.list` | ✅ | ✅ | ✅ 🔒 |
| `shipment.view` | ✅ | ✅ | ✅ 🔒 |
| `shipment.list_all` | ✅ | ✅ | ❌ |
| `shipment.update` | ✅ | ✅ | ❌ |
| `shipment.event.list` | ✅ | ✅ | ❌ |

### 4.10 Claim & Refund

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `claim.list` | ✅ | ✅ | ✅ 🔒 |
| `claim.view` | ✅ | ✅ | ✅ 🔒 |
| `claim.create` | ❌ | ❌ | ✅ 🔒 |
| `claim.review` | ✅ | ✅ | ❌ |
| `claim.list_all` | ✅ | ✅ | ❌ |
| `refund.list` | ✅ | ✅ | ✅ 🔒 |
| `refund.view` | ✅ | ✅ | ✅ 🔒 |
| `refund.process` | ✅ | ✅ | ❌ |
| `refund.list_all` | ✅ | ✅ | ❌ |

### 4.11 Tier Management

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `tier.list` | ✅ | ✅ | ✅ |
| `tier.view` | ✅ | ✅ | ✅ 🔒 |
| `tier.create` | ✅ | ✅ | ❌ |
| `tier.update` | ✅ | ✅ | ❌ |
| `tier.delete` | ✅ | ✅ | ❌ |

### 4.12 Leaderboard & Metrics

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `leaderboard.view` | ✅ | ✅ | ✅ |
| `leaderboard.manage` | ✅ | ✅ | ❌ |
| `metric.view` | ✅ | ✅ | ✅ 🔒 |
| `metric.view_all` | ✅ | ✅ | ❌ |

### 4.13 Address & Shipping Origin

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `address.manage` | ❌ | ❌ | ✅ 🔒 |
| `shipping_origin.list` | ✅ | ✅ | ❌ |
| `shipping_origin.manage` | ✅ | ✅ | ❌ |

### 4.14 Dashboard & Reporting

| Permission | Super Admin | Admin | Reseller |
|-----------|:-----------:|:-----:|:--------:|
| `dashboard.admin` | ✅ | ✅ | ❌ |
| `dashboard.reseller` | ❌ | ❌ | ✅ |
| `report.order` | ✅ | ✅ | ❌ |
| `report.reseller` | ✅ | ✅ | ❌ |
| `report.payment` | ✅ | ✅ | ❌ |

---

## 5. Permission Summary per Role

### Super Admin — 89 permissions (ALL)

Full access. Satu-satunya role yang bisa manage roles, permissions, dan user overrides.

### Admin — 65 permissions

Operasional harian lengkap termasuk fungsi keuangan. Bisa manage reseller, catalog, order, payment, fulfillment, shipment, claim review, refund processing, tier, reporting. **Tidak bisa** manage roles/permissions/users.

### Reseller — 22 permissions

Akses app sendiri. Cart, checkout, order (own), payment (own), shipment (own), claim (own), address (own), tier view, leaderboard view. Semua data **scoped ke reseller sendiri** (🔒).

---

## 6. Data Scope Rules

| Rule | Implementasi |
|------|-------------|
| Reseller hanya lihat data sendiri | Query filter: `WHERE resellerId = :currentResellerId` |
| Admin & Super Admin lihat semua data | Pakai permission `*.list_all` |
| User override bisa menambah/mengurangi akses | Check `UserPermissionOverride` sebelum `RolePermission` |
| Override bisa punya expiry | Check `expiresAt` pada `UserPermissionOverride` |

---

## 7. Authorization Check Flow

```
Request masuk
    │
    ▼
Extract user from token
    │
    ▼
Get user's roleId → Get RolePermission[] (effect = ALLOW)
    │
    ▼
Get UserPermissionOverride[] for this user
    │
    ▼
Merge permissions:
    1. Start dengan RolePermission (ALLOW)
    2. Apply UserPermissionOverride:
       - ALLOW → tambah permission
       - DENY  → hapus permission (deny wins)
    3. Check expiresAt → expired override diabaikan
    │
    ▼
Check required permission key untuk endpoint
    │
    ├── Permission ada → ✅ ALLOW → lanjut ke handler
    │                              → apply data scope (🔒) jika reseller
    │
    └── Permission tidak ada → ❌ 403 Forbidden
```

---

## 8. Middleware Implementation Guide

### Route → Permission Mapping

```
// Reseller routes
GET    /api/catalog          → catalog.browse
GET    /api/catalog/:id      → catalog.product.detail
POST   /api/cart             → cart.manage
PUT    /api/cart/:id         → cart.manage
DELETE /api/cart/:id         → cart.manage
POST   /api/checkout         → checkout.create_order
GET    /api/shipping-rates   → checkout.get_shipping_rates
GET    /api/orders           → order.list
GET    /api/orders/:id       → order.view
POST   /api/orders/:id/cancel → order.cancel
GET    /api/payments         → payment.list
GET    /api/payments/:id     → payment.view
POST   /api/payments         → payment.create
GET    /api/shipments        → shipment.list
GET    /api/shipments/:id    → shipment.view
POST   /api/claims           → claim.create
GET    /api/claims           → claim.list
GET    /api/claims/:id       → claim.view
GET    /api/refunds          → refund.list
GET    /api/refunds/:id      → refund.view
GET    /api/addresses        → address.manage
POST   /api/addresses        → address.manage
PUT    /api/addresses/:id    → address.manage
DELETE /api/addresses/:id    → address.manage
GET    /api/tiers            → tier.list
GET    /api/leaderboard      → leaderboard.view

// Admin routes
GET    /api/admin/dashboard        → dashboard.admin
GET    /api/admin/resellers        → reseller.list
GET    /api/admin/resellers/:id    → reseller.view
POST   /api/admin/resellers        → reseller.create
PUT    /api/admin/resellers/:id    → reseller.update
POST   /api/admin/resellers/:id/approve    → reseller.approve
POST   /api/admin/resellers/:id/reject     → reseller.reject
POST   /api/admin/resellers/:id/suspend    → reseller.suspend
POST   /api/admin/resellers/:id/reactivate → reseller.reactivate
PUT    /api/admin/resellers/:id/tier       → reseller.assign_tier
GET    /api/admin/catalog/categories       → catalog.category.list
POST   /api/admin/catalog/categories       → catalog.category.create
PUT    /api/admin/catalog/categories/:id   → catalog.category.update
DELETE /api/admin/catalog/categories/:id   → catalog.category.delete
GET    /api/admin/catalog/product-groups       → catalog.product_group.list
POST   /api/admin/catalog/product-groups       → catalog.product_group.create
PUT    /api/admin/catalog/product-groups/:id   → catalog.product_group.update
DELETE /api/admin/catalog/product-groups/:id   → catalog.product_group.delete
GET    /api/admin/catalog/products         → catalog.product.list
GET    /api/admin/catalog/products/:id     → catalog.product.view
POST   /api/admin/catalog/products         → catalog.product.create
PUT    /api/admin/catalog/products/:id     → catalog.product.update
DELETE /api/admin/catalog/products/:id     → catalog.product.delete
PUT    /api/admin/catalog/tier-prices      → catalog.tier_price.manage
GET    /api/admin/inventory                → inventory.view
POST   /api/admin/inventory/adjustment     → inventory.adjustment
POST   /api/admin/inventory/sync           → inventory.sync
GET    /api/admin/inventory/movements      → inventory.movement.list
GET    /api/admin/orders           → order.list_all
GET    /api/admin/orders/:id       → order.view
POST   /api/admin/orders/:id/cancel    → order.cancel
POST   /api/admin/orders/:id/fulfill   → order.send_to_fulfillment
PUT    /api/admin/orders/:id/status    → order.update_status
GET    /api/admin/payments         → payment.list_all
GET    /api/admin/payments/:id     → payment.view
GET    /api/admin/payments/:id/events → payment.event.list
GET    /api/admin/fulfillments     → fulfillment.list
GET    /api/admin/fulfillments/:id → fulfillment.view
POST   /api/admin/fulfillments/:id/retry → fulfillment.retry
GET    /api/admin/shipments        → shipment.list_all
GET    /api/admin/shipments/:id    → shipment.view
PUT    /api/admin/shipments/:id    → shipment.update
GET    /api/admin/shipments/:id/events → shipment.event.list
GET    /api/admin/claims           → claim.list_all
GET    /api/admin/claims/:id       → claim.view
PUT    /api/admin/claims/:id/review → claim.review
GET    /api/admin/refunds          → refund.list_all
GET    /api/admin/refunds/:id      → refund.view
POST   /api/admin/refunds/:id/process → refund.process
GET    /api/admin/tiers            → tier.list
POST   /api/admin/tiers            → tier.create
PUT    /api/admin/tiers/:id        → tier.update
DELETE /api/admin/tiers/:id        → tier.delete
GET    /api/admin/leaderboard      → leaderboard.view
POST   /api/admin/leaderboard      → leaderboard.manage
GET    /api/admin/metrics          → metric.view_all
GET    /api/admin/shipping-origins → shipping_origin.list
POST   /api/admin/shipping-origins → shipping_origin.manage
PUT    /api/admin/shipping-origins/:id → shipping_origin.manage
DELETE /api/admin/shipping-origins/:id → shipping_origin.manage
GET    /api/admin/reports/orders   → report.order
GET    /api/admin/reports/resellers → report.reseller
GET    /api/admin/reports/payments → report.payment

// Super Admin only
GET    /api/admin/users            → user.list
GET    /api/admin/users/:id        → user.view
POST   /api/admin/users            → user.create
PUT    /api/admin/users/:id        → user.update
DELETE /api/admin/users/:id        → user.delete
GET    /api/admin/roles            → role.list
GET    /api/admin/roles/:id        → role.view
POST   /api/admin/roles            → role.create
PUT    /api/admin/roles/:id        → role.update
DELETE /api/admin/roles/:id        → role.delete
GET    /api/admin/permissions      → permission.list
POST   /api/admin/permissions/override → permission.override
```

---

## 9. Seed Data

Saat deployment pertama, sistem harus seed:

1. **3 System Roles** — Super Admin, Admin, Reseller
2. **89 Permissions** — Semua permission key di dokumen ini
3. **RolePermission mappings** — Sesuai matrix di Section 4
4. **1 Super Admin user** — Akun pertama untuk bootstrap sistem

---

## 10. Future Considerations

| Item | Notes |
|------|-------|
| **Finance role** | Jika ke depan diperlukan pemisahan tanggung jawab keuangan, bisa dibuat role Finance baru via admin panel dan assign permission payment/refund/reporting |
| **Custom roles** | Admin bisa buat role baru selain 3 default (e.g., Warehouse Staff, CS Agent) via Super Admin |
| **Temporary access** | `UserPermissionOverride` dengan `expiresAt` untuk akses sementara |
| **IP restriction** | Tambahan layer keamanan untuk internal roles |
| **2FA** | Untuk Super Admin |
| **Audit log per permission check** | Log siapa akses apa kapan |
