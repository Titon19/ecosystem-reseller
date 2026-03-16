'use client';

import { useParams, useRouter } from 'next/navigation';
import {
  Box,
  Grid,
  Typography,
  Card,
  Button,
  Stack,
  Divider,
  Chip,
  Breadcrumbs,
  Link as MuiLink,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import {
  ArrowDownTrayIcon,
  PrinterIcon,
  CreditCardIcon,
  TruckIcon,
  MapPinIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { ORDERS_KEY, PAYMENTS_KEY, SHIPMENTS_KEY, CLAIMS_KEY } from '@/utils/seed';
import { Order, Payment, Shipment, Claim } from '@/types/schema';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useMemo, useState } from 'react';
import Link from 'next/link';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();

  const orders = storage.get<Order[]>(ORDERS_KEY) || [];
  const payments = storage.get<Payment[]>(PAYMENTS_KEY) || [];
  const shipments = storage.get<Shipment[]>(SHIPMENTS_KEY) || [];
  const allClaims = storage.get<Claim[]>(CLAIMS_KEY) || [];

  const order = useMemo(() => orders.find(o => o.id === Number(params.id)), [orders, params.id]);
  const payment = useMemo(() => payments.find(p => p.orderId === order?.id), [payments, order]);
  const shipment = useMemo(() => shipments.find(s => s.orderId === order?.id), [shipments, order]);
  const claims = useMemo(() => allClaims.filter(c => c.orderId === order?.id), [allClaims, order]);

  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [paying, setPaying] = useState(false);

  const handleMockPayment = () => {
    setPaying(true);
    setTimeout(() => {
      setPaying(false);
      setPayDialogOpen(false);
      alert('Mock: Redirecting to Midtrans payment gateway...');
    }, 1500);
  };

  if (!order) {
    return (
      <Box sx={{ py: 10, textAlign: 'center' }}>
        <Typography variant="h5">Order not found</Typography>
        <Button component={Link} href="/orders" sx={{ mt: 2 }}>Back to Orders</Button>
      </Box>
    );
  }

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Breadcrumbs>
          <MuiLink component={Link} href="/orders" underline="hover" color="inherit">Orders</MuiLink>
          <Typography color="text.primary">{order.orderNumber}</Typography>
        </Breadcrumbs>
      </Box>

      <PageHeader
        title={`Order ${order.orderNumber}`}
        subtitle={`Placed on ${formatDateTime(order.createdAt)}`}
        action={
          <Stack direction="row" spacing={2}>
            {order.status === 'WAITING_PAYMENT' && (
              <Button
                variant="contained"
                startIcon={<CreditCardIcon className="w-4 h-4" />}
                onClick={() => setPayDialogOpen(true)}
              >
                Pay Now
              </Button>
            )}
            <Button variant="outlined" startIcon={<PrinterIcon className="w-4 h-4" />}>Print Invoice</Button>
          </Stack>
        }
      />

      <Grid container spacing={3}>
        {/* === MAIN COLUMN === */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            {/* Status Overview */}
            <Card sx={{ p: 3 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Order Status</Typography>
                  <Chip
                    label={getStatusLabel(order.status)}
                    size="small"
                    color={STATUS_COLORS[order.status] || 'default'}
                    sx={{ mt: 0.5, fontWeight: 700 }}
                  />
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Payment</Typography>
                  {payment ? (
                    <Chip
                      label={getStatusLabel(payment.status)}
                      size="small"
                      color={STATUS_COLORS[payment.status] || 'default'}
                      sx={{ mt: 0.5, fontWeight: 700 }}
                    />
                  ) : (
                    <Typography variant="body2" fontWeight={700} sx={{ mt: 0.5, color: 'text.disabled' }}>Not Created</Typography>
                  )}
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Shipment</Typography>
                  {shipment ? (
                    <Chip
                      label={getStatusLabel(shipment.status)}
                      size="small"
                      color={STATUS_COLORS[shipment.status] || 'default'}
                      sx={{ mt: 0.5, fontWeight: 700 }}
                    />
                  ) : (
                    <Typography variant="body2" fontWeight={700} sx={{ mt: 0.5, color: 'text.disabled' }}>Not Shipped</Typography>
                  )}
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Items</Typography>
                  <Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>
                    {order.items?.length || 0} items
                  </Typography>
                </Grid>
              </Grid>
            </Card>

            {/* Order Items */}
            <Card sx={{ p: 0 }}>
              <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="subtitle1" fontWeight={700}>Order Items ({order.items?.length || 0})</Typography>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead sx={{ bgcolor: 'background.default' }}>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell align="right">Base Price</TableCell>
                      <TableCell align="right">Reseller Price</TableCell>
                      <TableCell align="center">Qty</TableCell>
                      <TableCell align="right">Subtotal</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.items?.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>{item.nameSnapshot}</Typography>
                          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.25 }}>
                            <Typography variant="caption" color="text.secondary">{item.skuSnapshot}</Typography>
                            {item.productGroupNameSnapshot && (
                              <>
                                <Typography variant="caption" color="text.disabled">&bull;</Typography>
                                <Typography variant="caption" color="text.disabled">{item.productGroupNameSnapshot}</Typography>
                              </>
                            )}
                          </Stack>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="caption" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                            {formatCurrency(item.basePriceSnapshot)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={600}>
                            {formatCurrency(item.finalUnitPriceSnapshot)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">{item.qty}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(item.lineSubtotalSnapshot)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>

            {/* Payment Details */}
            {payment && (
              <Card sx={{ p: 3 }}>
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>Payment Details</Typography>
                <Grid container spacing={2} sx={{ mt: 0.5 }}>
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Typography variant="caption" color="text.secondary" display="block">Gateway</Typography>
                    <Typography variant="body2" fontWeight={600}>{getStatusLabel(payment.gateway)}</Typography>
                  </Grid>
                  {payment.channel && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Channel</Typography>
                      <Typography variant="body2" fontWeight={600}>{getStatusLabel(payment.channel)}</Typography>
                    </Grid>
                  )}
                  {payment.gatewayPaymentType && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Payment Type</Typography>
                      <Typography variant="body2" fontWeight={600} sx={{ textTransform: 'capitalize' }}>
                        {payment.gatewayPaymentType.replace(/_/g, ' ')}
                      </Typography>
                    </Grid>
                  )}
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Typography variant="caption" color="text.secondary" display="block">Amount</Typography>
                    <Typography variant="body2" fontWeight={700}>{formatCurrency(payment.amount)}</Typography>
                  </Grid>
                  {payment.gatewayTransactionId && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Transaction ID</Typography>
                      <Typography variant="caption" fontWeight={600} sx={{ wordBreak: 'break-all' }}>
                        {payment.gatewayTransactionId}
                      </Typography>
                    </Grid>
                  )}
                  {payment.gatewayOrderId && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Gateway Order ID</Typography>
                      <Typography variant="caption" fontWeight={600} sx={{ wordBreak: 'break-all' }}>
                        {payment.gatewayOrderId}
                      </Typography>
                    </Grid>
                  )}
                  {payment.gatewayStatus && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Gateway Status</Typography>
                      <Typography variant="body2" fontWeight={600} sx={{ textTransform: 'capitalize' }}>
                        {payment.gatewayStatus}
                      </Typography>
                    </Grid>
                  )}
                  {payment.paidAt && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Paid At</Typography>
                      <Typography variant="body2" fontWeight={600}>{formatDateTime(payment.paidAt)}</Typography>
                    </Grid>
                  )}
                  {payment.vaNumbersJson && Array.isArray(payment.vaNumbersJson) && payment.vaNumbersJson.length > 0 && (
                    <Grid size={{ xs: 12 }}>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>Virtual Account</Typography>
                      {payment.vaNumbersJson.map((va: { bank: string; va_number: string }, idx: number) => (
                        <Box key={idx} sx={{ bgcolor: 'background.default', p: 1.5, borderRadius: 2, display: 'inline-flex', gap: 1, mr: 1 }}>
                          <Typography variant="caption" fontWeight={700} sx={{ textTransform: 'uppercase' }}>{va.bank}</Typography>
                          <Typography variant="caption" fontWeight={600} color="primary.main">{va.va_number}</Typography>
                        </Box>
                      ))}
                    </Grid>
                  )}
                  {payment.refundedAmount > 0 && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Refunded</Typography>
                      <Typography variant="body2" fontWeight={700} color="error.main">{formatCurrency(payment.refundedAmount)}</Typography>
                    </Grid>
                  )}
                </Grid>
              </Card>
            )}

            {/* Shipment Details */}
            {shipment && (
              <Card sx={{ p: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                  <TruckIcon className="w-5 h-5" style={{ color: '#64748b' }} />
                  <Typography variant="subtitle1" fontWeight={700}>Shipment Details</Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Typography variant="caption" color="text.secondary" display="block">Status</Typography>
                    <Chip
                      label={getStatusLabel(shipment.status)}
                      size="small"
                      color={STATUS_COLORS[shipment.status] || 'default'}
                      sx={{ mt: 0.5, fontWeight: 600 }}
                    />
                  </Grid>
                  {shipment.courierName && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Courier</Typography>
                      <Typography variant="body2" fontWeight={600}>{shipment.courierName}</Typography>
                      {shipment.serviceName && (
                        <Typography variant="caption" color="text.secondary">{shipment.serviceName}</Typography>
                      )}
                    </Grid>
                  )}
                  {shipment.waybillNumber && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Waybill Number</Typography>
                      <Typography variant="body2" fontWeight={700} color="primary.main">{shipment.waybillNumber}</Typography>
                    </Grid>
                  )}
                  {shipment.trackingNumber && shipment.trackingNumber !== shipment.waybillNumber && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Tracking Number</Typography>
                      <Typography variant="body2" fontWeight={600}>{shipment.trackingNumber}</Typography>
                    </Grid>
                  )}
                  {shipment.provider && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Provider</Typography>
                      <Typography variant="body2" fontWeight={600}>{getStatusLabel(shipment.provider)}</Typography>
                    </Grid>
                  )}
                  {shipment.deliveredAt && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Delivered At</Typography>
                      <Typography variant="body2" fontWeight={600}>{formatDateTime(shipment.deliveredAt)}</Typography>
                    </Grid>
                  )}
                  {shipment.trackingUrl && (
                    <Grid size={{ xs: 12 }}>
                      <MuiLink href={shipment.trackingUrl} target="_blank" variant="body2" fontWeight={600}>
                        Track Shipment
                      </MuiLink>
                    </Grid>
                  )}
                </Grid>
              </Card>
            )}

            {/* Shipping Origin Snapshot */}
            {order.shippingOriginNameSnapshot && (
              <Card sx={{ p: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                  <MapPinIcon className="w-5 h-5" style={{ color: '#64748b' }} />
                  <Typography variant="subtitle1" fontWeight={700}>Shipping Origin</Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="caption" color="text.secondary" display="block">Origin</Typography>
                    <Typography variant="body2" fontWeight={600}>{order.shippingOriginNameSnapshot}</Typography>
                    {order.shippingOriginAddressSnapshot && (
                      <Typography variant="caption" color="text.secondary">{order.shippingOriginAddressSnapshot}</Typography>
                    )}
                  </Grid>
                  {order.shippingOriginContactNameSnapshot && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Contact</Typography>
                      <Typography variant="body2" fontWeight={600}>{order.shippingOriginContactNameSnapshot}</Typography>
                    </Grid>
                  )}
                  {order.shippingOriginContactPhoneSnapshot && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary" display="block">Phone</Typography>
                      <Typography variant="body2" fontWeight={600}>{order.shippingOriginContactPhoneSnapshot}</Typography>
                    </Grid>
                  )}
                </Grid>
              </Card>
            )}

            {/* Delivery Address Snapshot */}
            {order.addressSnapshot && (
              <Card sx={{ p: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                  <MapPinIcon className="w-5 h-5" style={{ color: '#64748b' }} />
                  <Typography variant="subtitle1" fontWeight={700}>Delivery Address</Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="body2" fontWeight={600}>{order.addressSnapshot.recipient}</Typography>
                    <Typography variant="caption" color="text.secondary">{order.addressSnapshot.phone}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, lineHeight: 1.6 }}>
                      {order.addressSnapshot.addressLine}<br />
                      {order.addressSnapshot.city}, {order.addressSnapshot.province} {order.addressSnapshot.postalCode}
                    </Typography>
                    {order.addressSnapshot.notes && (
                      <Typography variant="caption" color="text.disabled" sx={{ mt: 0.5, display: 'block' }}>
                        Note: {order.addressSnapshot.notes}
                      </Typography>
                    )}
                  </Grid>
                </Grid>
              </Card>
            )}
          </Stack>
        </Grid>

        {/* === SIDEBAR === */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            {/* Order Summary */}
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Order Summary</Typography>
              <Stack spacing={1.5} sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                  <Typography variant="body2" fontWeight={600}>{formatCurrency(order.subtotal)}</Typography>
                </Box>
                {order.discountAmount > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Discount</Typography>
                    <Typography variant="body2" fontWeight={600} color="error.main">-{formatCurrency(order.discountAmount)}</Typography>
                  </Box>
                )}
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Shipping</Typography>
                  <Typography variant="body2" fontWeight={600}>{formatCurrency(order.shippingAmount)}</Typography>
                </Box>
                {order.shippingDiscountAmount > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Shipping Discount</Typography>
                    <Typography variant="body2" fontWeight={600} color="error.main">-{formatCurrency(order.shippingDiscountAmount)}</Typography>
                  </Box>
                )}
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body1" fontWeight={700}>Grand Total</Typography>
                  <Typography variant="body1" fontWeight={800} color="primary.main">{formatCurrency(order.totalAmount)}</Typography>
                </Box>
              </Stack>
            </Card>

            {/* Pricing Tier */}
            {order.pricingTierNameSnapshot && (
              <Card sx={{ p: 3 }}>
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>Pricing Tier</Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="body2" fontWeight={700}>{order.pricingTierNameSnapshot}</Typography>
                {order.resellerNameSnapshot && (
                  <Typography variant="caption" color="text.secondary">{order.resellerNameSnapshot}</Typography>
                )}
              </Card>
            )}

            {/* Courier Selection */}
            {order.selectedCourierName && (
              <Card sx={{ p: 3 }}>
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>Selected Courier</Typography>
                <Divider sx={{ my: 1 }} />
                <Stack spacing={0.5}>
                  <Typography variant="body2" fontWeight={700}>{order.selectedCourierName}</Typography>
                  {order.selectedServiceName && (
                    <Typography variant="caption" color="text.secondary">Service: {order.selectedServiceName}</Typography>
                  )}
                  {order.selectedEtaText && (
                    <Typography variant="caption" color="text.secondary">ETA: {order.selectedEtaText}</Typography>
                  )}
                </Stack>
              </Card>
            )}

            {/* Order Timeline */}
            <Card sx={{ p: 3 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                <ClockIcon className="w-4 h-4" style={{ color: '#64748b' }} />
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>Timeline</Typography>
              </Stack>
              <Divider sx={{ mb: 1.5 }} />
              <Stack spacing={1}>
                {[
                  { label: 'Created', date: order.createdAt },
                  { label: 'Paid', date: order.paidAt },
                  { label: 'Sent to Fulfillment', date: order.sentToFulfillmentAt },
                  { label: 'Processing', date: order.processingAt },
                  { label: 'Ready to Ship', date: order.readyToShipAt },
                  { label: 'Shipped', date: order.shippedAt },
                  { label: 'Delivered', date: order.deliveredAt },
                  { label: 'Completed', date: order.completedAt },
                  { label: 'Cancelled', date: order.cancelledAt },
                  { label: 'Expired', date: order.expiredAt },
                ].filter(e => e.date).map((event) => (
                  <Box key={event.label} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: event.label === 'Cancelled' || event.label === 'Expired' ? 'error.main' : 'success.main' }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', flexGrow: 1 }}>
                      <Typography variant="caption" fontWeight={600}>{event.label}</Typography>
                      <Typography variant="caption" color="text.secondary">{formatDateTime(event.date!)}</Typography>
                    </Box>
                  </Box>
                ))}
              </Stack>
            </Card>

            {/* Related Claims */}
            {claims.length > 0 && (
              <Card sx={{ p: 3 }}>
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>Related Claims</Typography>
                <Divider sx={{ my: 1 }} />
                <Stack spacing={1}>
                  {claims.map((claim) => (
                    <Box key={claim.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <MuiLink component={Link} href={`/claims/${claim.id}`} variant="caption" fontWeight={700} underline="hover">
                        {claim.claimNumber}
                      </MuiLink>
                      <Chip label={getStatusLabel(claim.status)} size="small" color={STATUS_COLORS[claim.status] || 'default'} sx={{ fontSize: '0.6rem', height: 20 }} />
                    </Box>
                  ))}
                </Stack>
              </Card>
            )}

            {/* Actions */}
            {order.status === 'COMPLETED' && (
              <Button
                component={Link}
                href={`/claims/create?orderId=${order.id}`}
                variant="outlined"
                color="error"
                fullWidth
              >
                File a Claim
              </Button>
            )}

            {order.note && (
              <Card sx={{ p: 3 }}>
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>Order Note</Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="body2" color="text.secondary">{order.note}</Typography>
              </Card>
            )}

            {order.claimDeadlineAt && (
              <Alert severity={new Date(order.claimDeadlineAt) > new Date() ? 'info' : 'warning'} sx={{ borderRadius: 2 }}>
                <Typography variant="caption" fontWeight={600} display="block">
                  Claim Deadline
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatDateTime(order.claimDeadlineAt)}
                </Typography>
              </Alert>
            )}
          </Stack>
        </Grid>
      </Grid>

      {/* Payment Dialog */}
      <Dialog
        open={payDialogOpen}
        onClose={() => !paying && setPayDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={700} component="span">Payment for {order.orderNumber}</Typography>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              You will be redirected to Midtrans to complete the payment.
            </Alert>

            <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 2 }}>
              <Stack spacing={1}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Order</Typography>
                  <Typography variant="body2" fontWeight={700}>{order.orderNumber}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                  <Typography variant="body2" fontWeight={600}>{formatCurrency(order.subtotal)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Shipping</Typography>
                  <Typography variant="body2" fontWeight={600}>{formatCurrency(order.shippingAmount)}</Typography>
                </Box>
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body1" fontWeight={700}>Total</Typography>
                  <Typography variant="body1" fontWeight={800} color="primary.main">
                    {formatCurrency(order.totalAmount)}
                  </Typography>
                </Box>
              </Stack>
            </Box>

            {payment?.gatewayRedirectUrl && (
              <Typography variant="caption" color="text.secondary">
                Payment link: {payment.gatewayRedirectUrl}
              </Typography>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant="outlined" onClick={() => setPayDialogOpen(false)} disabled={paying}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleMockPayment}
            disabled={paying}
            startIcon={paying ? <CircularProgress size={16} color="inherit" /> : <CreditCardIcon className="w-4 h-4" />}
            sx={{ minWidth: 160 }}
          >
            {paying ? 'Redirecting...' : `Pay ${formatCurrency(order.totalAmount)}`}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
