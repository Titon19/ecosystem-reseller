export const STATUS_COLORS: Record<string, "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning"> = {
  // Order & Generic Statuses
  WAITING_PAYMENT: 'warning',
  PAID: 'success',
  SENT_TO_FULFILLMENT: 'info',
  PROCESSING: 'info',
  READY_TO_SHIP: 'info',
  SHIPPED: 'info',
  DELIVERED: 'success',
  COMPLETED: 'success',
  CANCELLED: 'error',
  EXPIRED: 'error',

  // Additional Payment Statuses
  PENDING: 'warning',
  FAILED: 'error',
  PARTIALLY_REFUNDED: 'secondary',
  REFUNDED: 'secondary',

  // Additional Shipment Statuses
  BOOKED: 'info',
  PICKED_UP: 'info',
  IN_TRANSIT: 'info',
  OUT_FOR_DELIVERY: 'info',
  RETURNED: 'secondary',

  // Additional Claim Statuses
  SUBMITTED: 'warning',
  UNDER_REVIEW: 'info',
  APPROVED: 'success',
  REJECTED: 'error',
};

export const STATUS_LABELS: Record<string, string> = {
  // Order Statuses
  WAITING_PAYMENT: 'Waiting Payment',
  PAID: 'Paid',
  SENT_TO_FULFILLMENT: 'Sent to Fulfillment',
  PROCESSING: 'Processing',
  READY_TO_SHIP: 'Ready to Ship',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',

  // Payment Statuses
  PENDING: 'Pending',
  FAILED: 'Failed',
  PARTIALLY_REFUNDED: 'Partially Refunded',
  REFUNDED: 'Refunded',

  // Shipment Statuses
  BOOKED: 'Booked',
  PICKED_UP: 'Picked Up',
  IN_TRANSIT: 'In Transit',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  RETURNED: 'Returned',

  // Claim Statuses
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',

  // Payment Gateway
  MIDTRANS: 'Midtrans',

  // Payment Channels
  BANK_TRANSFER: 'Bank Transfer',
  QRIS: 'QRIS',
  GOPAY: 'GoPay',
  SHOPEEPAY: 'ShopeePay',
  CREDIT_CARD: 'Credit Card',
  CSTORE: 'Convenience Store',
  OTHER: 'Other',

  // Refund Methods
  E_WALLET: 'E-Wallet',

  // Claim Issue Types
  WRONG_ITEM: 'Wrong Item',
  DAMAGED_ITEM: 'Damaged Item',
  SHORT_SHIPMENT: 'Short Shipment',
  OVER_SHIPMENT: 'Over Shipment',

  // Claim Resolutions
  REFUND_ONLY: 'Refund Only',
  RETURN_AND_REFUND: 'Return & Refund',
  RESHIP_ONLY: 'Reship Only',
  RETURN_AND_RESHIP: 'Return & Reship',
  ADJUSTMENT_ONLY: 'Adjustment Only',
  NO_ACTION: 'No Action',

  // Shipment Provider
  JUBELIO: 'Jubelio',
  MANUAL: 'Manual',
};

/** Get human-readable label for any status/enum value */
export function getStatusLabel(status: string | undefined | null): string {
  if (!status) return '-';
  return STATUS_LABELS[status] || status.replace(/_/g, ' ');
}

export const DRAWER_WIDTH = 280;
