import { storage } from './storage';
import { 
  AccountType,
  ResellerStatus,
  OrderStatus,
  PaymentGateway,
  PaymentStatus, 
  ShipmentProvider, 
  ShipmentStatus,
  ClaimStatus,
  ClaimIssueType,
  Reseller, 
  User, 
  Address, 
  Category, 
  ProductGroup, 
  Product, 
  Order, 
  Payment, 
  Shipment, 
  Claim, 
  RefundPayout,
  RefundPayoutStatus,
  RefundMethod,
  ResellerMetricDaily,
  ResellerTier,
  PaymentChannel,
  ShippingOrigin,
  ProductTierPrice,
  ClaimResolution,
  StockMovementSource,
  StockMovementType,
  LeaderboardPeriod,
  LeaderboardPeriodType,
  LeaderboardPeriodStatus,
  LeaderboardResult
} from '@/types/schema';

export const AUTH_KEY = 'ecostocksv2_auth';
export const RESELLER_KEY = 'ecostocksv2_reseller';
export const ADDRESSES_KEY = 'ecostocksv2_addresses';
export const CATALOG_KEY = 'ecostocksv2_catalog';
export const ORDERS_KEY = 'ecostocksv2_orders';
export const PAYMENTS_KEY = 'ecostocksv2_payments';
export const SHIPMENTS_KEY = 'ecostocksv2_shipments';
export const CLAIMS_KEY = 'ecostocksv2_claims';
export const REFUNDS_KEY = 'ecostocksv2_refunds';
export const METRICS_KEY = 'ecostocksv2_metrics';
export const TIERS_KEY = 'ecostocksv2_tiers';
export const LEADERBOARD_PERIODS_KEY = 'ecostocksv2_leaderboard_periods';
export const LEADERBOARD_RESULTS_KEY = 'ecostocksv2_leaderboard_results';
export const RESELLERS_KEY = 'ecostocksv2_resellers';
export const ADMIN_AUTH_KEY = 'ecostocksv2_admin_auth';

export const initializeSeedData = () => {
  const now = new Date().toISOString();
  const dayAgo = new Date(Date.now() - 86400000).toISOString();
  const twoDaysAgo = new Date(Date.now() - 172800000).toISOString();
  const weekAgo = new Date(Date.now() - 604800000).toISOString();

  // 1. User & Reseller
  const mockUser: User = {
    id: 1,
    name: 'Budi Santoso',
    email: 'budi@reseller.com',
    phone: '081234567890',
    accountType: AccountType.RESELLER,
    isActive: true,
    createdAt: weekAgo,
    updatedAt: now
  };

  const mockReseller: Reseller = {
    id: 1,
    ownerUserId: 1,
    code: 'RS-001-BUDI',
    companyName: 'Berkah Abadi Store',
    status: ResellerStatus.APPROVED,
    isLeaderboardEligible: true,
    approvedAt: dayAgo,
    currentTierId: 2,
    createdAt: weekAgo,
    updatedAt: now
  };

  // 2. Tiers
  const mockTiers: ResellerTier[] = [
    { id: 1, name: 'Bronze', tierCode: 'BRONZE', level: 1, minMonthlyNetRevenue: 0, minMonthlyCompletedOrders: 0, evaluationWindowMonths: 1, benefitNote: 'Basic pricing', isActive: true, createdAt: weekAgo, updatedAt: now },
    { id: 2, name: 'Silver', tierCode: 'SILVER', level: 2, minMonthlyNetRevenue: 5000000, minMonthlyCompletedOrders: 20, evaluationWindowMonths: 1, benefitNote: '5% discount on selected items', isActive: true, createdAt: weekAgo, updatedAt: now },
    { id: 3, name: 'Gold', tierCode: 'GOLD', level: 3, minMonthlyNetRevenue: 25000000, minMonthlyCompletedOrders: 100, evaluationWindowMonths: 1, benefitNote: '10% discount + Priority support', isActive: true, createdAt: weekAgo, updatedAt: now }
  ];

  // 3. Addresses & Origins
  const mockAddresses: Address[] = [
    { id: 1, userId: 1, label: 'Gudang Utama', isDefault: true, recipient: 'Budi Santoso', phone: '081234567890', addressLine: 'Jl. Raya Merdeka No. 123', city: 'Jakarta Selatan', province: 'DKI Jakarta', postalCode: '12110', createdAt: weekAgo, updatedAt: now }
  ];

  const mockOrigins: ShippingOrigin[] = [
    { id: 1, code: 'WH-JKT', name: 'Main Warehouse Jakarta', contactName: 'Warehouse Manager', contactPhone: '021-123456', addressLine: 'Kawasan Industri Sunter', city: 'Jakarta Utara', province: 'DKI Jakarta', postalCode: '14350', isDefault: true, isActive: true, createdAt: weekAgo, updatedAt: now }
  ];

  // 4. Catalog
  const categories: Category[] = [
    { id: 1, name: 'Frozen Food', slug: 'frozen-food', description: 'Premium frozen food products, ready to cook', isActive: true, createdAt: weekAgo, updatedAt: now },
    { id: 2, name: 'Ready to Eat', slug: 'ready-to-eat', description: 'Ready-to-eat meals, just heat and serve', isActive: true, createdAt: weekAgo, updatedAt: now },
    { id: 3, name: 'Beverages', slug: 'beverages', description: 'Bottled drinks and beverage concentrates', isActive: true, createdAt: weekAgo, updatedAt: now },
    { id: 4, name: 'Snacks', slug: 'snacks', description: 'Packaged snacks and light bites', isActive: true, createdAt: weekAgo, updatedAt: now },
  ];

  const productGroups: ProductGroup[] = [
    { id: 1, categoryId: 1, name: 'Dimsum Series', slug: 'dimsum-series', description: 'Handcrafted dimsum varieties', isActive: true, createdAt: weekAgo, updatedAt: now },
    { id: 2, categoryId: 2, name: 'Rice Bowls', slug: 'rice-bowls', description: 'Complete rice bowl meals', isActive: true, createdAt: weekAgo, updatedAt: now },
    { id: 3, categoryId: 3, name: 'Coffee & Tea', slug: 'coffee-tea', description: 'Premium coffee and tea beverages', isActive: true, createdAt: weekAgo, updatedAt: now },
    { id: 4, categoryId: 1, name: 'Frozen Meats', slug: 'frozen-meats', description: 'Quality frozen meat cuts', isActive: true, createdAt: weekAgo, updatedAt: now },
    { id: 5, categoryId: 4, name: 'Chips & Crackers', slug: 'chips-crackers', description: 'Crunchy snack assortment', isActive: true, createdAt: weekAgo, updatedAt: now },
    { id: 6, categoryId: 3, name: 'Juice & Smoothie', slug: 'juice-smoothie', description: 'Fresh juice and smoothie bottles', isActive: true, createdAt: weekAgo, updatedAt: now },
  ];

  const products: Product[] = [
    {
      id: 1, productGroupId: 1, name: 'Dimsum Mix Platter (12 pcs)', slug: 'dimsum-mix-12', sku: 'FS-SNACK-001',
      description: 'Assorted premium dimsum platter with 4 varieties: hakau, siomay, lumpia udang, and pangsit. Handmade with fresh ingredients. Simply steam for 10 minutes.',
      basePrice: 65000, defaultResellerPrice: 55000, stockOnHand: 150, stockReserved: 10, weightGram: 500,
      lengthCm: 25, widthCm: 18, heightCm: 6, shippingCategory: 'frozen',
      imageUrl: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400&h=300&fit=crop',
      isActive: true, createdAt: weekAgo, updatedAt: now
    },
    {
      id: 2, productGroupId: 2, name: 'Nasi Goreng Spesial Ecostocks', slug: 'nasgor-spesial', sku: 'FS-MAIN-001',
      description: 'Signature fried rice with chicken, shrimp, and vegetables. Seasoned with special blend of spices. Microwave-ready in sealed packaging.',
      basePrice: 45000, defaultResellerPrice: 38000, stockOnHand: 50, stockReserved: 5, weightGram: 400,
      lengthCm: 22, widthCm: 16, heightCm: 5, shippingCategory: 'frozen',
      imageUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=300&fit=crop',
      isActive: true, createdAt: weekAgo, updatedAt: now
    },
    {
      id: 3, productGroupId: 3, name: 'Es Kopi Susu Gula Aren 1L', slug: 'es-kopi-1l', sku: 'FS-BEV-001',
      description: 'Premium cold brew coffee with fresh milk and palm sugar. Made from 100% Arabica beans sourced from Toraja. Best served cold.',
      basePrice: 85000, defaultResellerPrice: 70000, stockOnHand: 30, stockReserved: 0, weightGram: 1050,
      lengthCm: 8, widthCm: 8, heightCm: 25, shippingCategory: 'liquid',
      imageUrl: 'https://images.unsplash.com/photo-1559496417-e7f25cb247f3?w=400&h=300&fit=crop',
      isActive: true, createdAt: weekAgo, updatedAt: now
    },
    {
      id: 4, productGroupId: 1, name: 'Hakau Premium (20 pcs)', slug: 'hakau-premium-20', sku: 'FS-SNACK-002',
      description: 'Crystal shrimp dumplings with thin translucent wrapper. Made with premium prawn filling. Steam for 8 minutes until wrapper turns translucent.',
      basePrice: 78000, defaultResellerPrice: 65000, stockOnHand: 80, stockReserved: 5, weightGram: 600,
      lengthCm: 28, widthCm: 20, heightCm: 5, shippingCategory: 'frozen',
      imageUrl: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400&h=300&fit=crop',
      isActive: true, createdAt: weekAgo, updatedAt: now
    },
    {
      id: 5, productGroupId: 4, name: 'Chicken Katsu Frozen (5 pcs)', slug: 'chicken-katsu-5', sku: 'FS-MEAT-001',
      description: 'Breaded chicken cutlet, pre-fried and flash frozen. Just deep fry for 3 minutes or air fry for 8 minutes. Crispy outside, juicy inside.',
      basePrice: 55000, defaultResellerPrice: 45000, stockOnHand: 100, stockReserved: 8, weightGram: 750,
      lengthCm: 30, widthCm: 20, heightCm: 8, shippingCategory: 'frozen',
      imageUrl: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=400&h=300&fit=crop',
      isActive: true, createdAt: weekAgo, updatedAt: now
    },
    {
      id: 6, productGroupId: 2, name: 'Chicken Teriyaki Rice Bowl', slug: 'chicken-teriyaki-bowl', sku: 'FS-MAIN-002',
      description: 'Grilled chicken teriyaki over steamed Japanese rice with stir-fried vegetables. Complete meal in microwaveable container.',
      basePrice: 48000, defaultResellerPrice: 40000, stockOnHand: 45, stockReserved: 3, weightGram: 450,
      lengthCm: 20, widthCm: 15, heightCm: 6, shippingCategory: 'frozen',
      imageUrl: 'https://images.unsplash.com/photo-1569058242567-93de6f36f8eb?w=400&h=300&fit=crop',
      isActive: true, createdAt: weekAgo, updatedAt: now
    },
    {
      id: 7, productGroupId: 5, name: 'Keripik Singkong Balado (200g)', slug: 'keripik-balado-200', sku: 'FS-SNK-001',
      description: 'Crispy cassava chips with spicy balado seasoning. Made from fresh cassava, hand-sliced and fried to perfection.',
      basePrice: 25000, defaultResellerPrice: 20000, stockOnHand: 200, stockReserved: 0, weightGram: 220,
      lengthCm: 30, widthCm: 20, heightCm: 10, shippingCategory: 'others',
      imageUrl: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&h=300&fit=crop',
      isActive: true, createdAt: weekAgo, updatedAt: now
    },
    {
      id: 8, productGroupId: 6, name: 'Cold Pressed Orange Juice 500ml', slug: 'cold-pressed-orange-500', sku: 'FS-BEV-002',
      description: '100% pure cold-pressed orange juice. No added sugar, no preservatives. Made from fresh Pontianak oranges. Keep refrigerated.',
      basePrice: 35000, defaultResellerPrice: 28000, stockOnHand: 60, stockReserved: 2, weightGram: 530,
      lengthCm: 6, widthCm: 6, heightCm: 20, shippingCategory: 'liquid',
      imageUrl: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&h=300&fit=crop',
      isActive: true, createdAt: weekAgo, updatedAt: now
    },
    {
      id: 9, productGroupId: 4, name: 'Beef Patty Wagyu Blend (4 pcs)', slug: 'beef-patty-wagyu-4', sku: 'FS-MEAT-002',
      description: 'Premium beef patties blended with Wagyu fat for extra juiciness. Perfect for burgers. Each patty is 150g. Grill or pan-fry for best results.',
      basePrice: 95000, defaultResellerPrice: 80000, stockOnHand: 40, stockReserved: 3, weightGram: 650,
      lengthCm: 22, widthCm: 22, heightCm: 5, shippingCategory: 'frozen',
      imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
      isActive: true, createdAt: weekAgo, updatedAt: now
    },
    {
      id: 10, productGroupId: 3, name: 'Matcha Latte Concentrate 500ml', slug: 'matcha-latte-500', sku: 'FS-BEV-003',
      description: 'Premium Uji matcha concentrate. Mix with milk at 1:2 ratio for perfect matcha latte. Can serve hot or iced. Makes approximately 5 servings.',
      basePrice: 75000, defaultResellerPrice: 62000, stockOnHand: 0, stockReserved: 0, weightGram: 540,
      lengthCm: 6, widthCm: 6, heightCm: 22, shippingCategory: 'liquid',
      imageUrl: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=400&h=300&fit=crop',
      isActive: true, createdAt: weekAgo, updatedAt: now
    },
  ];

  const productTierPrices: ProductTierPrice[] = [
    // Bronze tier (id: 1) - same as defaultResellerPrice
    // Silver tier (id: 2) - 5% discount from reseller price
    { id: 1, productId: 1, tierId: 2, price: 52000, createdAt: weekAgo, updatedAt: now },
    { id: 2, productId: 2, tierId: 2, price: 36000, createdAt: weekAgo, updatedAt: now },
    { id: 3, productId: 3, tierId: 2, price: 66000, createdAt: weekAgo, updatedAt: now },
    { id: 4, productId: 4, tierId: 2, price: 62000, createdAt: weekAgo, updatedAt: now },
    { id: 5, productId: 5, tierId: 2, price: 43000, createdAt: weekAgo, updatedAt: now },
    // Gold tier (id: 3) - 10% discount from reseller price
    { id: 6, productId: 1, tierId: 3, price: 49000, createdAt: weekAgo, updatedAt: now },
    { id: 7, productId: 2, tierId: 3, price: 34000, createdAt: weekAgo, updatedAt: now },
    { id: 8, productId: 3, tierId: 3, price: 63000, createdAt: weekAgo, updatedAt: now },
    { id: 9, productId: 4, tierId: 3, price: 58000, createdAt: weekAgo, updatedAt: now },
    { id: 10, productId: 5, tierId: 3, price: 40000, createdAt: weekAgo, updatedAt: now },
  ];

  // 5. Orders & Related (Lifecycle Demonstration)
  const mockOrders: Order[] = [
    {
      id: 1, orderNumber: 'ORD-2024-001', resellerId: 1, createdByUserId: 1, status: OrderStatus.COMPLETED,
      subtotal: 130000, discountAmount: 0, shippingBaseAmount: 15000, shippingDiscountAmount: 0, shippingAmount: 15000, totalAmount: 145000,
      paidAt: '2024-03-01T10:05:00Z', processingAt: '2024-03-01T13:00:00Z',
      shippedAt: '2024-03-02T09:00:00Z', deliveredAt: '2024-03-02T15:00:00Z', completedAt: '2024-03-02T17:00:00Z',
      createdAt: '2024-03-01T10:00:00Z', updatedAt: '2024-03-02T17:00:00Z',
      items: [
        { id: 1, orderId: 1, productId: 1, qty: 2, skuSnapshot: 'FS-SNACK-001', nameSnapshot: 'Dimsum Mix Platter (12 pcs)', basePriceSnapshot: 65000, resellerPriceSnapshot: 55000, finalUnitPriceSnapshot: 55000, discountAmountSnapshot: 0, lineSubtotalSnapshot: 110000, createdAt: weekAgo, updatedAt: now },
        { id: 2, orderId: 1, productId: 2, qty: 1, skuSnapshot: 'FS-MAIN-001', nameSnapshot: 'Nasi Goreng Spesial Ecostocks', basePriceSnapshot: 45000, resellerPriceSnapshot: 38000, finalUnitPriceSnapshot: 38000, discountAmountSnapshot: 0, lineSubtotalSnapshot: 38000, createdAt: weekAgo, updatedAt: now }
      ]
    },
    {
      id: 2, orderNumber: 'ORD-2024-002', resellerId: 1, createdByUserId: 1, status: OrderStatus.WAITING_PAYMENT,
      subtotal: 110000, discountAmount: 0, shippingBaseAmount: 15000, shippingDiscountAmount: 0, shippingAmount: 15000, totalAmount: 125000,
      createdAt: now, updatedAt: now,
      items: [
        { id: 3, orderId: 2, productId: 1, qty: 2, skuSnapshot: 'FS-SNACK-001', nameSnapshot: 'Dimsum Mix Platter (12 pcs)', basePriceSnapshot: 65000, resellerPriceSnapshot: 55000, finalUnitPriceSnapshot: 55000, discountAmountSnapshot: 0, lineSubtotalSnapshot: 110000, createdAt: now, updatedAt: now }
      ]
    },
    {
      id: 3, orderNumber: 'ORD-2024-003', resellerId: 1, createdByUserId: 1, status: OrderStatus.PAID,
      subtotal: 140000, discountAmount: 0, shippingBaseAmount: 15000, shippingDiscountAmount: 0, shippingAmount: 15000, totalAmount: 155000,
      paidAt: dayAgo, createdAt: twoDaysAgo, updatedAt: dayAgo,
      items: [
        { id: 4, orderId: 3, productId: 3, qty: 2, skuSnapshot: 'FS-BEV-001', nameSnapshot: 'Es Kopi Susu Gula Aren 1L', basePriceSnapshot: 85000, resellerPriceSnapshot: 70000, finalUnitPriceSnapshot: 70000, discountAmountSnapshot: 0, lineSubtotalSnapshot: 140000, createdAt: twoDaysAgo, updatedAt: now }
      ]
    },
    {
      id: 4, orderNumber: 'ORD-2024-004', resellerId: 1, createdByUserId: 1, status: OrderStatus.PROCESSING,
      subtotal: 170000, discountAmount: 0, shippingBaseAmount: 15000, shippingDiscountAmount: 0, shippingAmount: 15000, totalAmount: 185000,
      paidAt: twoDaysAgo, processingAt: dayAgo, createdAt: threeDaysAgo(now), updatedAt: dayAgo,
      items: [
        { id: 5, orderId: 4, productId: 1, qty: 2, skuSnapshot: 'FS-SNACK-001', nameSnapshot: 'Dimsum Mix Platter (12 pcs)', basePriceSnapshot: 65000, resellerPriceSnapshot: 55000, finalUnitPriceSnapshot: 55000, discountAmountSnapshot: 0, lineSubtotalSnapshot: 110000, createdAt: threeDaysAgo(now), updatedAt: now },
        { id: 6, orderId: 4, productId: 3, qty: 1, skuSnapshot: 'FS-BEV-001', nameSnapshot: 'Es Kopi Susu Gula Aren 1L', basePriceSnapshot: 85000, resellerPriceSnapshot: 70000, finalUnitPriceSnapshot: 70000, discountAmountSnapshot: 0, lineSubtotalSnapshot: 70000, createdAt: threeDaysAgo(now), updatedAt: now }
      ]
    },
    {
      id: 5, orderNumber: 'ORD-2024-005', resellerId: 1, createdByUserId: 1, status: OrderStatus.SHIPPED,
      subtotal: 110000, discountAmount: 0, shippingBaseAmount: 15000, shippingDiscountAmount: 0, shippingAmount: 15000, totalAmount: 125000,
      paidAt: threeDaysAgo(now), processingAt: twoDaysAgo, shippedAt: dayAgo,
      createdAt: weekAgo, updatedAt: dayAgo,
      items: [
        { id: 7, orderId: 5, productId: 1, qty: 2, skuSnapshot: 'FS-SNACK-001', nameSnapshot: 'Dimsum Mix Platter (12 pcs)', basePriceSnapshot: 65000, resellerPriceSnapshot: 55000, finalUnitPriceSnapshot: 55000, discountAmountSnapshot: 0, lineSubtotalSnapshot: 110000, createdAt: weekAgo, updatedAt: now }
      ]
    }
  ];

  const mockPayments: Payment[] = [
    { id: 1, orderId: 1, resellerId: 1, gateway: PaymentGateway.MIDTRANS, channel: PaymentChannel.QRIS, status: PaymentStatus.PAID, amount: 145000, currency: 'IDR', refundedAmount: 0, gatewayTransactionId: 'TXN-MT-001', gatewayOrderId: 'ORD-2024-001-PAY', gatewayStatus: 'settlement', gatewayPaymentType: 'qris', paidAt: '2024-03-01T10:05:00Z', createdAt: '2024-03-01T10:00:00Z', updatedAt: now },
    { id: 2, orderId: 3, resellerId: 1, gateway: PaymentGateway.MIDTRANS, channel: PaymentChannel.BANK_TRANSFER, status: PaymentStatus.PAID, amount: 155000, currency: 'IDR', refundedAmount: 0, gatewayTransactionId: 'TXN-MT-002', gatewayOrderId: 'ORD-2024-003-PAY', gatewayStatus: 'settlement', gatewayPaymentType: 'bank_transfer', vaNumbersJson: [{ bank: 'bca', va_number: '8801234567890' }], paidAt: dayAgo, createdAt: twoDaysAgo, updatedAt: now },
    { id: 3, orderId: 4, resellerId: 1, gateway: PaymentGateway.MIDTRANS, channel: PaymentChannel.GOPAY, status: PaymentStatus.PAID, amount: 185000, currency: 'IDR', refundedAmount: 0, gatewayTransactionId: 'TXN-MT-003', gatewayOrderId: 'ORD-2024-004-PAY', gatewayStatus: 'settlement', gatewayPaymentType: 'gopay', paidAt: twoDaysAgo, createdAt: threeDaysAgo(now), updatedAt: now },
    { id: 4, orderId: 5, resellerId: 1, gateway: PaymentGateway.MIDTRANS, channel: PaymentChannel.BANK_TRANSFER, status: PaymentStatus.PAID, amount: 125000, currency: 'IDR', refundedAmount: 0, gatewayTransactionId: 'TXN-MT-004', gatewayOrderId: 'ORD-2024-005-PAY', gatewayStatus: 'settlement', gatewayPaymentType: 'bank_transfer', vaNumbersJson: [{ bank: 'bni', va_number: '9801234567890' }], paidAt: threeDaysAgo(now), createdAt: weekAgo, updatedAt: now }
  ];

  const mockShipments: Shipment[] = [
    { id: 1, orderId: 1, provider: ShipmentProvider.MANUAL, status: ShipmentStatus.DELIVERED, courierName: 'GrabExpress', waybillNumber: 'GE-12345678', deliveredAt: '2024-03-02T15:00:00Z', createdAt: '2024-03-01T11:00:00Z', updatedAt: now },
    { id: 2, orderId: 5, provider: ShipmentProvider.JUBELIO, status: ShipmentStatus.IN_TRANSIT, courierName: 'JNE', serviceName: 'REG', waybillNumber: 'JNE-987654321', inTransitAt: dayAgo, createdAt: twoDaysAgo, updatedAt: now }
  ];

  const mockClaims: Claim[] = [
    { id: 1, claimNumber: 'CLM-2024-001', orderId: 1, resellerId: 1, createdByUserId: 1, status: ClaimStatus.COMPLETED, submittedAt: '2024-03-03T09:00:00Z', note: 'One item missing from delivery', createdAt: '2024-03-03T09:00:00Z', updatedAt: now },
    { id: 2, claimNumber: 'CLM-2024-002', orderId: 1, resellerId: 1, createdByUserId: 1, status: ClaimStatus.SUBMITTED, submittedAt: dayAgo, note: 'Item arrived damaged, packaging was torn', createdAt: dayAgo, updatedAt: now },
    { id: 3, claimNumber: 'CLM-2024-003', orderId: 4, resellerId: 1, createdByUserId: 1, status: ClaimStatus.UNDER_REVIEW, submittedAt: twoDaysAgo, note: 'Wrong item received, ordered dimsum but got nasi goreng', createdAt: twoDaysAgo, updatedAt: now },
    { id: 4, claimNumber: 'CLM-2024-004', orderId: 5, resellerId: 1, createdByUserId: 1, status: ClaimStatus.APPROVED, submittedAt: weekAgo, note: 'Short shipment - only received 1 of 2 items', createdAt: weekAgo, updatedAt: dayAgo },
    { id: 5, claimNumber: 'CLM-2024-005', orderId: 1, resellerId: 1, createdByUserId: 1, status: ClaimStatus.REJECTED, submittedAt: weekAgo, note: 'Requesting refund for item I changed my mind about', createdAt: weekAgo, updatedAt: twoDaysAgo },
  ];

  // Multiple resellers for admin view
  const mockResellers: Reseller[] = [
    { ...mockReseller },
    { id: 2, ownerUserId: 2, code: 'RS-002-SITI', companyName: 'Aminah Jaya', status: ResellerStatus.APPROVED, isLeaderboardEligible: true, approvedAt: weekAgo, currentTierId: 3, createdAt: weekAgo, updatedAt: now },
    { id: 3, ownerUserId: 3, code: 'RS-003-ANDI', companyName: 'Wijaya Cell', status: ResellerStatus.APPROVED, isLeaderboardEligible: true, approvedAt: weekAgo, currentTierId: 3, createdAt: weekAgo, updatedAt: now },
    { id: 4, ownerUserId: 4, code: 'RS-004-DEWI', companyName: 'Dewi Store', status: ResellerStatus.PENDING, isLeaderboardEligible: false, createdAt: dayAgo, updatedAt: now },
    { id: 5, ownerUserId: 5, code: 'RS-005-EKO', companyName: 'Eko Mandiri', status: ResellerStatus.SUSPENDED, isLeaderboardEligible: false, currentTierId: 1, notes: 'Suspended due to policy violation', createdAt: weekAgo, updatedAt: now },
    { id: 6, ownerUserId: 6, code: 'RS-006-RINA', companyName: 'Rina Shop', status: ResellerStatus.APPROVED, isLeaderboardEligible: true, approvedAt: weekAgo, currentTierId: 1, createdAt: weekAgo, updatedAt: now },
    { id: 7, ownerUserId: 7, code: 'RS-007-FAJAR', companyName: 'Fajar Jaya', status: ResellerStatus.REJECTED, isLeaderboardEligible: false, rejectedReason: 'Incomplete documents', createdAt: weekAgo, updatedAt: now },
  ];

  // Admin user
  const mockAdminUser: User = {
    id: 100,
    name: 'Admin Foodstocks',
    email: 'admin@foodstocks.id',
    phone: '081200000000',
    accountType: AccountType.INTERNAL,
    isActive: true,
    createdAt: weekAgo,
    updatedAt: now
  };

  const mockRefunds: RefundPayout[] = [
    { id: 1, orderId: 1, resellerId: 1, claimId: 1, status: RefundPayoutStatus.PAID, amount: 45000, method: RefundMethod.BANK_TRANSFER, destinationName: 'Budi Santoso', destinationAccount: '1234567890', destinationProvider: 'BCA', note: 'Refund for missing item', paidAt: '2024-03-05T10:00:00Z', requestedById: 1, createdAt: '2024-03-04T10:00:00Z', updatedAt: now }
  ];

  const mockMetrics: ResellerMetricDaily[] = [
    { id: 1, resellerId: 1, metricDate: '2024-03-01', paidOrdersCount: 1, completedOrdersCount: 0, cancelledOrdersCount: 0, grossRevenue: 130000, netRevenue: 130000, refundAmount: 0, itemsQty: 2, claimCount: 0, createdAt: now, updatedAt: now },
    { id: 2, resellerId: 1, metricDate: '2024-03-02', paidOrdersCount: 0, completedOrdersCount: 1, cancelledOrdersCount: 0, grossRevenue: 0, netRevenue: 130000, refundAmount: 0, itemsQty: 0, claimCount: 0, createdAt: now, updatedAt: now }
  ];

  // 8. Leaderboard
  const mockLeaderboardPeriods: LeaderboardPeriod[] = [
    { id: 1, periodType: LeaderboardPeriodType.MONTHLY, status: LeaderboardPeriodStatus.FINALIZED, periodKey: '2024-02', startDate: '2024-02-01', endDate: '2024-02-29', finalizedAt: '2024-03-01T00:00:00Z', createdAt: weekAgo, updatedAt: now },
    { id: 2, periodType: LeaderboardPeriodType.MONTHLY, status: LeaderboardPeriodStatus.OPEN, periodKey: '2024-03', startDate: '2024-03-01', endDate: '2024-03-31', createdAt: weekAgo, updatedAt: now },
    { id: 3, periodType: LeaderboardPeriodType.WEEKLY, status: LeaderboardPeriodStatus.FINALIZED, periodKey: '2024-W09', startDate: '2024-02-26', endDate: '2024-03-03', finalizedAt: '2024-03-04T00:00:00Z', createdAt: weekAgo, updatedAt: now },
    { id: 4, periodType: LeaderboardPeriodType.WEEKLY, status: LeaderboardPeriodStatus.OPEN, periodKey: '2024-W10', startDate: '2024-03-04', endDate: '2024-03-10', createdAt: weekAgo, updatedAt: now },
  ];

  const mockLeaderboardResults: LeaderboardResult[] = [
    // Monthly 2024-03 (current, open) - periodId: 2
    { id: 1, periodId: 2, resellerId: 1, tierNameSnapshot: 'Silver', rank: 4, previousRank: 6, rankDelta: 2, grossRevenue: 670000, netRevenue: 625000, paidOrdersCount: 5, completedOrdersCount: 3, itemsQty: 12, claimCount: 1, refundAmount: 45000, createdAt: now },
    { id: 2, periodId: 2, resellerId: 101, tierNameSnapshot: 'Gold', rank: 1, previousRank: 1, rankDelta: 0, grossRevenue: 2850000, netRevenue: 2700000, paidOrdersCount: 22, completedOrdersCount: 19, itemsQty: 85, claimCount: 0, refundAmount: 0, createdAt: now },
    { id: 3, periodId: 2, resellerId: 102, tierNameSnapshot: 'Gold', rank: 2, previousRank: 3, rankDelta: 1, grossRevenue: 2100000, netRevenue: 1980000, paidOrdersCount: 18, completedOrdersCount: 15, itemsQty: 62, claimCount: 1, refundAmount: 35000, createdAt: now },
    { id: 4, periodId: 2, resellerId: 103, tierNameSnapshot: 'Gold', rank: 3, previousRank: 2, rankDelta: -1, grossRevenue: 1750000, netRevenue: 1650000, paidOrdersCount: 14, completedOrdersCount: 12, itemsQty: 48, claimCount: 0, refundAmount: 0, createdAt: now },
    { id: 5, periodId: 2, resellerId: 104, tierNameSnapshot: 'Silver', rank: 5, previousRank: 4, rankDelta: -1, grossRevenue: 580000, netRevenue: 540000, paidOrdersCount: 4, completedOrdersCount: 3, itemsQty: 10, claimCount: 0, refundAmount: 0, createdAt: now },
    { id: 6, periodId: 2, resellerId: 105, tierNameSnapshot: 'Bronze', rank: 6, previousRank: 7, rankDelta: 1, grossRevenue: 320000, netRevenue: 300000, paidOrdersCount: 3, completedOrdersCount: 2, itemsQty: 6, claimCount: 0, refundAmount: 0, createdAt: now },
    { id: 7, periodId: 2, resellerId: 106, tierNameSnapshot: 'Bronze', rank: 7, previousRank: 5, rankDelta: -2, grossRevenue: 210000, netRevenue: 195000, paidOrdersCount: 2, completedOrdersCount: 1, itemsQty: 4, claimCount: 1, refundAmount: 15000, createdAt: now },
    { id: 8, periodId: 2, resellerId: 107, tierNameSnapshot: 'Bronze', rank: 8, previousRank: 8, rankDelta: 0, grossRevenue: 150000, netRevenue: 140000, paidOrdersCount: 1, completedOrdersCount: 1, itemsQty: 3, claimCount: 0, refundAmount: 0, createdAt: now },
    { id: 9, periodId: 2, resellerId: 108, tierNameSnapshot: 'Bronze', rank: 9, previousRank: 10, rankDelta: 1, grossRevenue: 90000, netRevenue: 85000, paidOrdersCount: 1, completedOrdersCount: 0, itemsQty: 2, claimCount: 0, refundAmount: 0, createdAt: now },
    { id: 10, periodId: 2, resellerId: 109, tierNameSnapshot: 'Bronze', rank: 10, previousRank: 9, rankDelta: -1, grossRevenue: 55000, netRevenue: 50000, paidOrdersCount: 1, completedOrdersCount: 0, itemsQty: 1, claimCount: 0, refundAmount: 0, createdAt: now },
    // Monthly 2024-02 (finalized) - periodId: 1
    { id: 11, periodId: 1, resellerId: 1, tierNameSnapshot: 'Silver', rank: 6, previousRank: undefined, rankDelta: undefined, grossRevenue: 450000, netRevenue: 420000, paidOrdersCount: 3, completedOrdersCount: 2, itemsQty: 8, claimCount: 0, refundAmount: 0, createdAt: weekAgo },
    // Weekly 2024-W10 (current, open) - periodId: 4
    { id: 12, periodId: 4, resellerId: 1, tierNameSnapshot: 'Silver', rank: 3, previousRank: 5, rankDelta: 2, grossRevenue: 270000, netRevenue: 255000, paidOrdersCount: 2, completedOrdersCount: 1, itemsQty: 5, claimCount: 0, refundAmount: 0, createdAt: now },
    { id: 13, periodId: 4, resellerId: 101, tierNameSnapshot: 'Gold', rank: 1, grossRevenue: 680000, netRevenue: 650000, paidOrdersCount: 6, completedOrdersCount: 5, itemsQty: 20, claimCount: 0, refundAmount: 0, createdAt: now },
    { id: 14, periodId: 4, resellerId: 102, tierNameSnapshot: 'Gold', rank: 2, grossRevenue: 520000, netRevenue: 490000, paidOrdersCount: 4, completedOrdersCount: 3, itemsQty: 14, claimCount: 0, refundAmount: 0, createdAt: now },
  ];

  function threeDaysAgo(d: string) { return new Date(new Date(d).getTime() - 259200000).toISOString(); }

  // Persist to Storage
  storage.set(AUTH_KEY, { user: mockUser, token: 'mock-jwt-token' });
  storage.set(RESELLER_KEY, mockReseller);
  storage.set(ADDRESSES_KEY, mockAddresses);
  storage.set(CATALOG_KEY, { categories, productGroups, products, productTierPrices });
  storage.set(ORDERS_KEY, mockOrders);
  storage.set(PAYMENTS_KEY, mockPayments);
  storage.set(SHIPMENTS_KEY, mockShipments);
  storage.set(CLAIMS_KEY, mockClaims);
  storage.set(REFUNDS_KEY, mockRefunds);
  storage.set(METRICS_KEY, mockMetrics);
  storage.set(TIERS_KEY, mockTiers);
  storage.set(LEADERBOARD_PERIODS_KEY, mockLeaderboardPeriods);
  storage.set(LEADERBOARD_RESULTS_KEY, mockLeaderboardResults);
  storage.set(RESELLERS_KEY, mockResellers);
  storage.set(ADMIN_AUTH_KEY, { user: mockAdminUser, token: 'mock-admin-jwt-token' });

  console.log('Seed data initialized successfully with full lifecycle coverage and schema alignment');
};
