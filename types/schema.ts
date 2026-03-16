// --- ENUMS ---

export enum AccountType {
  INTERNAL = 'INTERNAL',
  RESELLER = 'RESELLER',
}

export enum ResellerStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  SUSPENDED = 'SUSPENDED',
}

export enum OrderStatus {
  WAITING_PAYMENT = 'WAITING_PAYMENT',
  PAID = 'PAID',
  SENT_TO_FULFILLMENT = 'SENT_TO_FULFILLMENT',
  PROCESSING = 'PROCESSING',
  READY_TO_SHIP = 'READY_TO_SHIP',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
}

export enum FulfillmentProvider {
  JUBELIO = 'JUBELIO',
  MANUAL = 'MANUAL',
}

export enum FulfillmentSyncStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  FAILED = 'FAILED',
  NOT_REQUIRED = 'NOT_REQUIRED',
}

export enum ShipmentProvider {
  JUBELIO = 'JUBELIO',
  MANUAL = 'MANUAL',
}

export enum ShipmentCollectionMethod {
  PICKUP = 'PICKUP',
  DROP_OFF = 'DROP_OFF',
}

export enum ShipmentDeliveryType {
  NOW = 'NOW',
  SCHEDULED = 'SCHEDULED',
}

export enum ShipmentStatus {
  PENDING = 'PENDING',
  BOOKED = 'BOOKED',
  PICKED_UP = 'PICKED_UP',
  IN_TRANSIT = 'IN_TRANSIT',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  RETURNED = 'RETURNED',
  CANCELLED = 'CANCELLED',
}

export enum ShipmentSyncSource {
  WEBHOOK = 'WEBHOOK',
  POLLING = 'POLLING',
  MANUAL = 'MANUAL',
  SYSTEM = 'SYSTEM',
}

export enum PaymentGateway {
  MIDTRANS = 'MIDTRANS',
}

export enum PaymentChannel {
  BANK_TRANSFER = 'BANK_TRANSFER',
  QRIS = 'QRIS',
  GOPAY = 'GOPAY',
  SHOPEEPAY = 'SHOPEEPAY',
  CREDIT_CARD = 'CREDIT_CARD',
  CSTORE = 'CSTORE',
  OTHER = 'OTHER',
}

/** @deprecated Use PaymentGateway instead */
export type PaymentMethod = PaymentGateway;

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
  PARTIALLY_REFUNDED = 'PARTIALLY_REFUNDED',
  REFUNDED = 'REFUNDED',
}

export enum PermissionEffect {
  ALLOW = 'ALLOW',
  DENY = 'DENY',
}

export enum ClaimStatus {
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED',
}

export enum ClaimIssueType {
  WRONG_ITEM = 'WRONG_ITEM',
  DAMAGED_ITEM = 'DAMAGED_ITEM',
  SHORT_SHIPMENT = 'SHORT_SHIPMENT',
  OVER_SHIPMENT = 'OVER_SHIPMENT',
  OTHER = 'OTHER',
}

export enum ClaimResolution {
  REFUND_ONLY = 'REFUND_ONLY',
  RETURN_AND_REFUND = 'RETURN_AND_REFUND',
  RESHIP_ONLY = 'RESHIP_ONLY',
  RETURN_AND_RESHIP = 'RETURN_AND_RESHIP',
  ADJUSTMENT_ONLY = 'ADJUSTMENT_ONLY',
  NO_ACTION = 'NO_ACTION',
}

export enum RefundMethod {
  BANK_TRANSFER = 'BANK_TRANSFER',
  E_WALLET = 'E_WALLET',
}

export enum RefundPayoutStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export enum StockMovementType {
  INITIAL = 'INITIAL',
  IN = 'IN',
  OUT = 'OUT',
  RESERVE = 'RESERVE',
  RELEASE = 'RELEASE',
  ADJUSTMENT_PLUS = 'ADJUSTMENT_PLUS',
  ADJUSTMENT_MINUS = 'ADJUSTMENT_MINUS',
  RETURN_IN = 'RETURN_IN',
  CLAIM_OUT = 'CLAIM_OUT',
  REFUND_WRITE_OFF = 'REFUND_WRITE_OFF',
}

export enum StockMovementSource {
  SYSTEM = 'SYSTEM',
  ORDER = 'ORDER',
  PAYMENT = 'PAYMENT',
  FULFILLMENT = 'FULFILLMENT',
  SHIPMENT = 'SHIPMENT',
  CLAIM = 'CLAIM',
  REFUND = 'REFUND',
  MANUAL = 'MANUAL',
}

export enum LeaderboardPeriodType {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  YEARLY = 'YEARLY',
}

export enum LeaderboardPeriodStatus {
  OPEN = 'OPEN',
  FINALIZED = 'FINALIZED',
  CANCELLED = 'CANCELLED',
}

// --- CORE MODELS ---

export interface Role {
  id: number;
  code: string;
  name: string;
  description?: string;
  isSystem: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  accountType: AccountType;
  roleId?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Permission {
  id: number;
  key: string;
  module?: string;
  action?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RolePermission {
  roleId: number;
  permissionId: number;
  effect: PermissionEffect;
  createdAt: string;
}

export interface UserPermissionOverride {
  userId: number;
  permissionId: number;
  effect: PermissionEffect;
  grantedById?: number;
  note?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

// --- RESELLER ---

export interface Reseller {
  id: number;
  ownerUserId: number;
  code: string;
  companyName: string;
  status: ResellerStatus;
  isLeaderboardEligible: boolean;
  approvedAt?: string;
  rejectedReason?: string;
  notes?: string;
  currentTierId?: number;
  currentTierAssignedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResellerTier {
  id: number;
  name: string;
  tierCode: string;
  level: number;
  description?: string;
  isActive: boolean;
  minMonthlyNetRevenue?: number;
  minMonthlyCompletedOrders?: number;
  evaluationWindowMonths: number;
  benefitNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResellerTierHistory {
  id: number;
  resellerId: number;
  tierId: number;
  effectiveStartAt: string;
  effectiveEndAt?: string;
  basisNetRevenue?: number;
  basisCompletedOrders?: number;
  evaluationNote?: string;
  createdAt: string;
}

// --- SHIPPING / ADDRESS ---

export interface ShippingOrigin {
  id: number;
  code: string;
  name: string;
  externalOriginId?: string;
  contactName: string;
  contactPhone: string;
  contactEmail?: string;
  organization?: string;
  addressLine: string;
  note?: string;
  city?: string;
  province?: string;
  postalCode: string;
  latitude?: number;
  longitude?: number;
  providerAreaId?: string;
  providerLocationId?: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: number;
  userId: number;
  label: string;
  isDefault: boolean;
  recipient: string;
  phone: string;
  addressLine: string;
  city: string;
  province: string;
  postalCode: string;
  notes?: string;
  latitude?: number;
  longitude?: number;
  providerAreaId?: string;
  providerLocationId?: string;
  createdAt: string;
  updatedAt: string;
}

// --- CATALOG ---

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductGroup {
  id: number;
  categoryId: number;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: number;
  productGroupId: number;
  name: string;
  slug: string;
  sku: string;
  externalProductId?: string;
  description?: string;
  imageUrl?: string;
  basePrice: number;
  defaultResellerPrice?: number;
  stockOnHand: number;
  stockReserved: number;
  weightGram: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  shippingCategory?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductTierPrice {
  id: number;
  productId: number;
  tierId: number;
  price: number;
  createdAt: string;
  updatedAt: string;
}

// --- CART ---

export interface Cart {
  id: number;
  userId: number;
  selectedAddressId?: number;
  selectedOriginId?: number;
  selectedShippingOptionId?: number;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: number;
  cartId: number;
  productId: number;
  qty: number;
  isSelected: boolean;
  createdAt: string;
  updatedAt: string;
  product?: Product;
}

export interface CartShippingOption {
  id: number;
  cartId: number;
  originId: number;
  addressId: number;
  provider: ShipmentProvider;
  externalRateId?: string;
  courierCompany?: string;
  courierCode?: string;
  courierName?: string;
  serviceName?: string;
  serviceCode?: string;
  etaText?: string;
  collectionMethod?: ShipmentCollectionMethod;
  deliveryType?: ShipmentDeliveryType;
  scheduledAt?: string;
  shippingFee: number;
  insuranceFee: number;
  totalPrice: number;
  isValid: boolean;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

// --- ORDER ---

export interface Order {
  id: number;
  orderNumber: string;
  resellerId: number;
  createdByUserId: number;
  status: OrderStatus;
  resellerNameSnapshot?: string;
  pricingTierId?: number;
  pricingTierNameSnapshot?: string;
  shippingOriginId?: number;
  shippingOriginNameSnapshot?: string;
  shippingOriginAddressSnapshot?: string;
  shippingOriginContactNameSnapshot?: string;
  shippingOriginContactPhoneSnapshot?: string;
  shippingProvider?: ShipmentProvider;
  selectedCourierCompany?: string;
  selectedCourierCode?: string;
  selectedCourierName?: string;
  selectedServiceName?: string;
  selectedServiceCode?: string;
  selectedEtaText?: string;
  shippingCollectionMethod?: ShipmentCollectionMethod;
  shippingDeliveryType?: ShipmentDeliveryType;
  shippingScheduledAt?: string;
  subtotal: number;
  discountAmount: number;
  shippingBaseAmount: number;
  shippingDiscountAmount: number;
  shippingAmount: number;
  totalAmount: number;
  note?: string;
  paidAt?: string;
  sentToFulfillmentAt?: string;
  processingAt?: string;
  readyToShipAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  expiredAt?: string;
  claimDeadlineAt?: string;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
  addressSnapshot?: OrderAddressSnapshot;
  payment?: Payment;
  shipment?: Shipment;
  claims?: Claim[];
  refundPayouts?: RefundPayout[];
}

export interface OrderAddressSnapshot {
  id: number;
  orderId: number;
  sourceAddressId?: number;
  recipient: string;
  phone: string;
  addressLine: string;
  city: string;
  province: string;
  postalCode: string;
  notes?: string;
  latitude?: number;
  longitude?: number;
  providerAreaId?: string;
  providerLocationId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  qty: number;
  skuSnapshot: string;
  nameSnapshot: string;
  categoryNameSnapshot?: string;
  productGroupNameSnapshot?: string;
  basePriceSnapshot: number;
  resellerPriceSnapshot: number;
  finalUnitPriceSnapshot: number;
  discountAmountSnapshot: number;
  lineSubtotalSnapshot: number;
  weightGramSnapshot?: number;
  lengthCmSnapshot?: number;
  widthCmSnapshot?: number;
  heightCmSnapshot?: number;
  shippingCategorySnapshot?: string;
  createdAt: string;
  updatedAt: string;
}

// --- PAYMENT ---

export interface Payment {
  id: number;
  orderId: number;
  resellerId: number;
  createdByUserId?: number;
  gateway: PaymentGateway;
  channel?: PaymentChannel;
  status: PaymentStatus;
  amount: number;
  refundedAmount: number;
  currency: string;
  gatewayTransactionId?: string;
  gatewayOrderId?: string;
  gatewayToken?: string;
  gatewayRedirectUrl?: string;
  gatewayStatus?: string;
  gatewayPaymentType?: string;
  gatewayFraudStatus?: string;
  gatewayApprovalCode?: string;
  gatewayExpiredAt?: string;
  gatewaySettledAt?: string;
  gatewayPayloadJson?: any;
  vaNumbersJson?: any;
  paidAt?: string;
  failedAt?: string;
  expiredAt?: string;
  cancelledAt?: string;
  refundedAt?: string;
  lastWebhookAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentEvent {
  id: number;
  paymentId: number;
  eventType: string;
  eventKey?: string;
  status?: string;
  signatureKey?: string;
  payloadJson: any;
  occurredAt?: string;
  receivedAt: string;
  createdAt: string;
}

// --- FULFILLMENT ---

export interface FulfillmentSync {
  id: number;
  orderId: number;
  provider: FulfillmentProvider;
  syncStatus: FulfillmentSyncStatus;
  externalOrderId?: string;
  externalOrderNumber?: string;
  requestPayloadJson?: any;
  responsePayloadJson?: any;
  attemptCount: number;
  lastAttemptAt?: string;
  sentAt?: string;
  acknowledgedAt?: string;
  failedAt?: string;
  lastError?: string;
  createdAt: string;
  updatedAt: string;
}

// --- SHIPMENT ---

export interface Shipment {
  id: number;
  orderId: number;
  provider: ShipmentProvider;
  status: ShipmentStatus;
  externalShipmentId?: string;
  externalWaybillId?: string;
  externalTrackingId?: string;
  externalReferenceId?: string;
  courierCompany?: string;
  courierCode?: string;
  courierName?: string;
  serviceName?: string;
  serviceCode?: string;
  collectionMethod?: ShipmentCollectionMethod;
  deliveryType?: ShipmentDeliveryType;
  scheduledAt?: string;
  waybillNumber?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  labelUrl?: string;
  bookedCost?: number;
  latestCost?: number;
  providerStatusRaw?: string;
  providerDescriptionRaw?: string;
  receiverNameRaw?: string;
  statusUpdatedAt?: string;
  lastTrackingAt?: string;
  bookedAt?: string;
  pickedUpAt?: string;
  inTransitAt?: string;
  outForDeliveryAt?: string;
  deliveredAt?: string;
  failedAt?: string;
  returnedAt?: string;
  cancelledAt?: string;
  proofOfDeliveryUrl?: string;
  lastError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShipmentEvent {
  id: number;
  shipmentId: number;
  source: ShipmentSyncSource;
  status?: ShipmentStatus;
  statusRaw?: string;
  eventCode?: string;
  title?: string;
  description?: string;
  location?: string;
  receiverName?: string;
  eventAt?: string;
  payloadJson?: any;
  createdById?: number;
  createdAt: string;
}

export interface ShipmentSyncLog {
  id: number;
  shipmentId?: number;
  provider: ShipmentProvider;
  source: ShipmentSyncSource;
  eventType?: string;
  headersJson?: any;
  payloadJson?: any;
  providerOrderId?: string;
  providerShipmentId?: string;
  providerWaybillId?: string;
  providerTrackingId?: string;
  statusRaw?: string;
  parsedCost?: number;
  isValid?: boolean;
  processedAt?: string;
  receivedAt: string;
  handledById?: number;
  note?: string;
  error?: string;
  createdAt: string;
}

// --- CLAIM ---

export interface Claim {
  id: number;
  claimNumber: string;
  orderId: number;
  resellerId: number;
  createdByUserId: number;
  status: ClaimStatus;
  submittedAt: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
  items?: ClaimItem[];
}

export interface ClaimItem {
  id: number;
  claimId: number;
  orderItemId: number;
  issueType: ClaimIssueType;
  qty: number;
  note?: string;
  requestedResolution?: ClaimResolution;
  finalResolution?: ClaimResolution;
  createdAt: string;
  updatedAt: string;
}

export interface RefundPayout {
  id: number;
  orderId: number;
  resellerId: number;
  claimId?: number;
  status: RefundPayoutStatus;
  amount: number;
  method: RefundMethod;
  destinationName?: string;
  destinationAccount?: string;
  destinationProvider?: string;
  paymentProofUrl?: string;
  paidAt?: string;
  failedAt?: string;
  cancelledAt?: string;
  note?: string;
  requestedById: number;
  processedById?: number;
  createdAt: string;
  updatedAt: string;
}

// --- STOCK ---

export interface StockMovement {
  id: number;
  productId: number;
  type: StockMovementType;
  source: StockMovementSource;
  qty: number;
  stockOnHandBefore: number;
  stockOnHandAfter: number;
  stockReservedBefore: number;
  stockReservedAfter: number;
  note?: string;
  orderId?: number;
  orderItemId?: number;
  claimId?: number;
  performedById?: number;
  createdAt: string;
}

// --- METRICS ---

export interface ResellerMetricDaily {
  id: number;
  resellerId: number;
  metricDate: string;
  paidOrdersCount: number;
  completedOrdersCount: number;
  cancelledOrdersCount: number;
  grossRevenue: number;
  netRevenue: number;
  refundAmount: number;
  itemsQty: number;
  claimCount: number;
  tierIdSnapshot?: number;
  tierNameSnapshot?: string;
  createdAt: string;
  updatedAt: string;
}

// --- LEADERBOARD ---

export interface LeaderboardPeriod {
  id: number;
  periodType: LeaderboardPeriodType;
  status: LeaderboardPeriodStatus;
  periodKey: string;
  startDate: string;
  endDate: string;
  note?: string;
  finalizedAt?: string;
  finalizedById?: number;
  createdAt: string;
  updatedAt: string;
}

export interface LeaderboardResult {
  id: number;
  periodId: number;
  resellerId: number;
  tierIdSnapshot?: number;
  tierNameSnapshot?: string;
  rank: number;
  previousRank?: number;
  rankDelta?: number;
  grossRevenue: number;
  netRevenue: number;
  paidOrdersCount: number;
  completedOrdersCount: number;
  itemsQty: number;
  claimCount: number;
  refundAmount: number;
  createdAt: string;
}
