'use client';

import { useParams } from 'next/navigation';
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
  Alert,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import {
  BanknotesIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { REFUNDS_KEY, ORDERS_KEY, CLAIMS_KEY, PAYMENTS_KEY } from '@/utils/seed';
import { RefundPayout, Order, Claim, Payment, RefundPayoutStatus } from '@/types/schema';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useMemo } from 'react';
import Link from 'next/link';

const REFUND_STEPS = [
  RefundPayoutStatus.PENDING,
  RefundPayoutStatus.PAID,
];

function getActiveStep(status: RefundPayoutStatus): number {
  if (status === RefundPayoutStatus.FAILED || status === RefundPayoutStatus.CANCELLED) return -1;
  const idx = REFUND_STEPS.indexOf(status);
  return idx >= 0 ? idx : 0;
}

export default function RefundDetailPage() {
  const params = useParams();

  const refunds = storage.get<RefundPayout[]>(REFUNDS_KEY) || [];
  const orders = storage.get<Order[]>(ORDERS_KEY) || [];
  const claims = storage.get<Claim[]>(CLAIMS_KEY) || [];
  const payments = storage.get<Payment[]>(PAYMENTS_KEY) || [];

  const refund = useMemo(() => refunds.find(r => r.id === Number(params.id)), [refunds, params.id]);
  const order = useMemo(() => orders.find(o => o.id === refund?.orderId), [orders, refund]);
  const claim = useMemo(() => claims.find(c => c.id === refund?.claimId), [claims, refund]);
  const payment = useMemo(() => payments.find(p => p.orderId === refund?.orderId), [payments, refund]);

  if (!refund) {
    return (
      <Box sx={{ py: 10, textAlign: 'center' }}>
        <BanknotesIcon className="w-12 h-12 mx-auto mb-2" style={{ color: '#94a3b8' }} />
        <Typography variant="h6" fontWeight={700} gutterBottom>Refund Not Found</Typography>
        <Button component={Link} href="/refunds" variant="outlined" sx={{ mt: 2 }}>
          Back to Refunds
        </Button>
      </Box>
    );
  }

  const activeStep = getActiveStep(refund.status);
  const isFailed = refund.status === RefundPayoutStatus.FAILED;
  const isCancelled = refund.status === RefundPayoutStatus.CANCELLED;
  const isPaid = refund.status === RefundPayoutStatus.PAID;

  const handleWhatsApp = () => {
    const message = `Halo Admin Ecostocks, saya ingin menanyakan status refund #${refund.id} untuk order ${order?.orderNumber || '-'}. Status saat ini: ${getStatusLabel(refund.status)}. Mohon informasinya. Terima kasih.`;
    window.open(`https://wa.me/628123456789?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Breadcrumbs>
          <MuiLink component={Link} href="/refunds" underline="hover" color="inherit">Refunds</MuiLink>
          <Typography color="text.primary">#{refund.id}</Typography>
        </Breadcrumbs>
      </Box>

      <PageHeader
        title={`Refund #${refund.id}`}
        subtitle={`Created on ${formatDateTime(refund.createdAt)}`}
        action={
          <Button
            variant="contained"
            color="success"
            startIcon={<ChatBubbleLeftRightIcon className="w-4 h-4" />}
            onClick={handleWhatsApp}
          >
            Contact CS via WhatsApp
          </Button>
        }
      />

      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            {/* Status Progress */}
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                Refund Status
              </Typography>

              {isFailed ? (
                <Alert
                  severity="error"
                  icon={<XCircleIcon className="w-5 h-5" />}
                  sx={{ mt: 2, borderRadius: 2 }}
                >
                  <Typography variant="body2" fontWeight={600}>Refund Failed</Typography>
                  <Typography variant="caption" color="text.secondary">
                    The refund disbursement has failed. Please contact CS for assistance.
                  </Typography>
                </Alert>
              ) : isCancelled ? (
                <Alert
                  severity="warning"
                  icon={<XCircleIcon className="w-5 h-5" />}
                  sx={{ mt: 2, borderRadius: 2 }}
                >
                  <Typography variant="body2" fontWeight={600}>Refund Cancelled</Typography>
                  <Typography variant="caption" color="text.secondary">
                    This refund has been cancelled. Contact CS if you believe this is an error.
                  </Typography>
                </Alert>
              ) : (
                <Stepper activeStep={activeStep} alternativeLabel sx={{ mt: 3 }}>
                  {REFUND_STEPS.map((step) => (
                    <Step key={step}>
                      <StepLabel>
                        <Typography variant="caption" fontWeight={600}>
                          {getStatusLabel(step)}
                        </Typography>
                      </StepLabel>
                    </Step>
                  ))}
                </Stepper>
              )}

              <Divider sx={{ my: 2.5 }} />

              {/* Status Overview Grid */}
              <Grid container spacing={2}>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Status</Typography>
                  <Chip
                    label={getStatusLabel(refund.status)}
                    size="small"
                    color={STATUS_COLORS[refund.status] || 'default'}
                    sx={{ mt: 0.5, fontWeight: 700 }}
                  />
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Amount</Typography>
                  <Typography variant="body2" fontWeight={700} color="error.main" sx={{ mt: 0.5 }}>
                    {formatCurrency(refund.amount)}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Method</Typography>
                  <Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>
                    {getStatusLabel(refund.method)}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Disbursed</Typography>
                  <Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>
                    {refund.paidAt ? formatDate(refund.paidAt) : '-'}
                  </Typography>
                </Grid>
              </Grid>
            </Card>

            {/* Destination Details */}
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                Destination Details
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Where the refund will be / has been sent.
              </Typography>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">
                      Account Holder
                    </Typography>
                    <Typography variant="body2" fontWeight={700} sx={{ mt: 0.5 }}>
                      {refund.destinationName || '-'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">
                      Account Number
                    </Typography>
                    <Typography variant="body2" fontWeight={700} sx={{ mt: 0.5 }}>
                      {refund.destinationAccount || '-'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">
                      Provider / Bank
                    </Typography>
                    <Typography variant="body2" fontWeight={700} sx={{ mt: 0.5 }}>
                      {refund.destinationProvider || '-'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">
                      Payment Proof
                    </Typography>
                    {refund.paymentProofUrl ? (
                      <MuiLink href={refund.paymentProofUrl} target="_blank" variant="body2" fontWeight={700} sx={{ mt: 0.5, display: 'block' }}>
                        View Proof
                      </MuiLink>
                    ) : (
                      <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5 }}>
                        Not available
                      </Typography>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </Card>

            {/* Note */}
            {refund.note && (
              <Card sx={{ p: 3 }}>
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                  Note
                </Typography>
                <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {refund.note}
                  </Typography>
                </Box>
              </Card>
            )}
          </Stack>
        </Grid>

        {/* Sidebar */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            {/* Refund Summary */}
            <Card sx={{ p: 3 }}>
              <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>
                Refund Summary
              </Typography>

              <Divider sx={{ my: 1.5 }} />

              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="caption" color="text.secondary">Refund Amount</Typography>
                  <Typography variant="body2" fontWeight={700} color="error.main">
                    {formatCurrency(refund.amount)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="caption" color="text.secondary">Method</Typography>
                  <Typography variant="caption" fontWeight={600}>
                    {getStatusLabel(refund.method)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="caption" color="text.secondary">Status</Typography>
                  <Chip
                    label={getStatusLabel(refund.status)}
                    size="small"
                    color={STATUS_COLORS[refund.status] || 'default'}
                    sx={{ fontSize: '0.6rem', height: 20 }}
                  />
                </Box>
              </Stack>
            </Card>

            {/* Related Order */}
            {order && (
              <Card sx={{ p: 3 }}>
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>
                  Related Order
                </Typography>

                <Divider sx={{ my: 1.5 }} />

                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Order Number</Typography>
                    <Typography variant="caption" fontWeight={700}>{order.orderNumber}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Order Date</Typography>
                    <Typography variant="caption" fontWeight={600}>{formatDate(order.createdAt)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Order Total</Typography>
                    <Typography variant="caption" fontWeight={600}>{formatCurrency(order.totalAmount)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Order Status</Typography>
                    <Chip label={getStatusLabel(order.status)} size="small" color={STATUS_COLORS[order.status] || 'default'} sx={{ fontSize: '0.6rem', height: 20 }} />
                  </Box>
                </Stack>

                <Button
                  component={Link}
                  href={`/orders/${order.id}`}
                  variant="outlined"
                  size="small"
                  fullWidth
                  sx={{ mt: 2, borderRadius: 2 }}
                >
                  View Order
                </Button>
              </Card>
            )}

            {/* Related Claim */}
            {claim && (
              <Card sx={{ p: 3 }}>
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>
                  Related Claim
                </Typography>

                <Divider sx={{ my: 1.5 }} />

                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Claim Number</Typography>
                    <Typography variant="caption" fontWeight={700}>{claim.claimNumber}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Submitted</Typography>
                    <Typography variant="caption" fontWeight={600}>{formatDate(claim.submittedAt)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Status</Typography>
                    <Chip label={getStatusLabel(claim.status)} size="small" color={STATUS_COLORS[claim.status] || 'default'} sx={{ fontSize: '0.6rem', height: 20 }} />
                  </Box>
                </Stack>

                <Button
                  component={Link}
                  href={`/claims/${claim.id}`}
                  variant="outlined"
                  size="small"
                  fullWidth
                  sx={{ mt: 2, borderRadius: 2 }}
                >
                  View Claim
                </Button>
              </Card>
            )}

            {/* Original Payment */}
            {payment && (
              <Card sx={{ p: 3 }}>
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>
                  Original Payment
                </Typography>

                <Divider sx={{ my: 1.5 }} />

                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Amount Paid</Typography>
                    <Typography variant="caption" fontWeight={600}>{formatCurrency(payment.amount)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Method</Typography>
                    <Typography variant="caption" fontWeight={600}>{getStatusLabel(payment.gateway)}</Typography>
                  </Box>
                  {payment.channel && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="caption" color="text.secondary">Channel</Typography>
                      <Typography variant="caption" fontWeight={600}>{getStatusLabel(payment.channel)}</Typography>
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Total Refunded</Typography>
                    <Typography variant="caption" fontWeight={700} color="error.main">
                      {formatCurrency(payment.refundedAmount)}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Payment Status</Typography>
                    <Chip label={getStatusLabel(payment.status)} size="small" color={STATUS_COLORS[payment.status] || 'default'} sx={{ fontSize: '0.6rem', height: 20 }} />
                  </Box>
                </Stack>
              </Card>
            )}

            {/* Timeline */}
            <Card sx={{ p: 3 }}>
              <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>
                Timeline
              </Typography>

              <Divider sx={{ my: 1.5 }} />

              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'warning.main' }} />
                  <Box>
                    <Typography variant="caption" fontWeight={600}>Refund Requested</Typography>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {formatDateTime(refund.createdAt)}
                    </Typography>
                  </Box>
                </Box>

                {refund.paidAt && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
                    <Box>
                      <Typography variant="caption" fontWeight={600}>Refund Disbursed</Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {formatDateTime(refund.paidAt)}
                      </Typography>
                    </Box>
                  </Box>
                )}

                {refund.failedAt && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'error.main' }} />
                    <Box>
                      <Typography variant="caption" fontWeight={600}>Disbursement Failed</Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {formatDateTime(refund.failedAt)}
                      </Typography>
                    </Box>
                  </Box>
                )}

                {refund.cancelledAt && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'error.main' }} />
                    <Box>
                      <Typography variant="caption" fontWeight={600}>Refund Cancelled</Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {formatDateTime(refund.cancelledAt)}
                      </Typography>
                    </Box>
                  </Box>
                )}
              </Stack>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
