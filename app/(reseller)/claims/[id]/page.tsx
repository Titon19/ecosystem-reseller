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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import {
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { ORDERS_KEY, CLAIMS_KEY, REFUNDS_KEY } from '@/utils/seed';
import { Order, Claim, ClaimStatus, RefundPayout } from '@/types/schema';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useMemo } from 'react';
import Link from 'next/link';

const ISSUE_TYPE_LABELS: Record<string, string> = {
  WRONG_ITEM: 'Barang Salah',
  DAMAGED_ITEM: 'Barang Rusak',
  SHORT_SHIPMENT: 'Barang Kurang',
  OVER_SHIPMENT: 'Barang Lebih',
  OTHER: 'Lainnya',
};

const RESOLUTION_LABELS: Record<string, string> = {
  REFUND_ONLY: 'Refund Saja',
  RETURN_AND_REFUND: 'Retur & Refund',
  RESHIP_ONLY: 'Kirim Ulang',
  RETURN_AND_RESHIP: 'Retur & Kirim Ulang',
  ADJUSTMENT_ONLY: 'Penyesuaian Saja',
  NO_ACTION: 'Tidak Ada Tindakan',
};

const CLAIM_STEPS = [
  ClaimStatus.SUBMITTED,
  ClaimStatus.UNDER_REVIEW,
  ClaimStatus.APPROVED,
  ClaimStatus.COMPLETED,
];

function getActiveStep(status: ClaimStatus): number {
  if (status === ClaimStatus.REJECTED) return -1;
  const idx = CLAIM_STEPS.indexOf(status);
  return idx >= 0 ? idx : 0;
}

export default function ClaimDetailPage() {
  const params = useParams();

  const claims = storage.get<Claim[]>(CLAIMS_KEY) || [];
  const orders = storage.get<Order[]>(ORDERS_KEY) || [];
  const refunds = storage.get<RefundPayout[]>(REFUNDS_KEY) || [];

  const claim = useMemo(() => claims.find(c => c.id === Number(params.id)), [claims, params.id]);
  const order = useMemo(() => orders.find(o => o.id === claim?.orderId), [orders, claim]);
  const claimRefunds = useMemo(() => refunds.filter(r => r.claimId === claim?.id), [refunds, claim]);

  if (!claim) {
    return (
      <Box sx={{ py: 10, textAlign: 'center' }}>
        <DocumentTextIcon className="w-12 h-12 mx-auto mb-2" style={{ color: '#94a3b8' }} />
        <Typography variant="h6" fontWeight={700} gutterBottom>Klaim Tidak Ditemukan</Typography>
        <Button component={Link} href="/claims" variant="outlined" sx={{ mt: 2 }}>
          Kembali ke Daftar Klaim
        </Button>
      </Box>
    );
  }

  const handleWhatsApp = () => {
    const message = `Halo Admin Ecostocks, saya ingin menanyakan status klaim ${claim.claimNumber} untuk pesanan ${order?.orderNumber || '-'}.\nStatus saat ini: ${claim.status}`;
    window.open(`https://wa.me/628123456789?text=${encodeURIComponent(message)}`, '_blank');
  };

  const activeStep = getActiveStep(claim.status);
  const isRejected = claim.status === ClaimStatus.REJECTED;

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Breadcrumbs>
          <MuiLink component={Link} href="/claims" underline="hover" color="inherit">Claims</MuiLink>
          <Typography color="text.primary">{claim.claimNumber}</Typography>
        </Breadcrumbs>
      </Box>

      <PageHeader
        title={`Klaim ${claim.claimNumber}`}
        subtitle={`Diajukan pada ${formatDateTime(claim.submittedAt)}`}
        action={
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              color="success"
              startIcon={<ChatBubbleLeftRightIcon className="w-4 h-4" />}
              onClick={handleWhatsApp}
            >
              Hubungi CS via WhatsApp
            </Button>
          </Stack>
        }
      />

      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            {/* Status Progress */}
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                Status Klaim
              </Typography>

              {isRejected ? (
                <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                  <Typography variant="body2" fontWeight={600}>Klaim Ditolak</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Klaim ini telah ditolak oleh tim kami. Silakan hubungi CS untuk informasi lebih lanjut.
                  </Typography>
                </Alert>
              ) : (
                <Stepper activeStep={activeStep} alternativeLabel sx={{ mt: 3 }}>
                  {CLAIM_STEPS.map((step) => (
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

              <Grid container spacing={2}>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Status</Typography>
                  <Chip
                    label={getStatusLabel(claim.status)}
                    size="small"
                    color={STATUS_COLORS[claim.status] || 'default'}
                    sx={{ mt: 0.5, fontWeight: 700 }}
                  />
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Tanggal Diajukan</Typography>
                  <Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>
                    {formatDate(claim.submittedAt)}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">No. Order</Typography>
                  <MuiLink
                    component={Link}
                    href={`/orders/${order?.id}`}
                    underline="hover"
                    variant="body2"
                    fontWeight={600}
                    sx={{ mt: 0.5, display: 'block' }}
                  >
                    {order?.orderNumber || '-'}
                  </MuiLink>
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Item Diklaim</Typography>
                  <Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>
                    {claim.items?.length || 0} item
                  </Typography>
                </Grid>
              </Grid>
            </Card>

            {/* Claimed Items */}
            <Card sx={{ p: 0 }}>
              <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="subtitle1" fontWeight={700}>Item yang Diklaim</Typography>
              </Box>

              {claim.items && claim.items.length > 0 ? (
                <TableContainer>
                  <Table>
                    <TableHead sx={{ bgcolor: 'background.default' }}>
                      <TableRow>
                        <TableCell>Item</TableCell>
                        <TableCell>Jenis Masalah</TableCell>
                        <TableCell align="center">Qty Diklaim</TableCell>
                        <TableCell>Preferensi</TableCell>
                        <TableCell>Keputusan</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {claim.items.map((ci) => {
                        const orderItem = order?.items?.find(oi => oi.id === ci.orderItemId);
                        return (
                          <TableRow key={ci.id}>
                            <TableCell>
                              <Typography variant="body2" fontWeight={600}>
                                {orderItem?.nameSnapshot || `Item #${ci.orderItemId}`}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {orderItem?.skuSnapshot || '-'}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={ISSUE_TYPE_LABELS[ci.issueType] || ci.issueType}
                                size="small"
                                variant="outlined"
                                sx={{ fontSize: '0.7rem' }}
                              />
                            </TableCell>
                            <TableCell align="center">
                              <Typography variant="body2" fontWeight={700}>{ci.qty}</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="caption">
                                {ci.requestedResolution
                                  ? RESOLUTION_LABELS[ci.requestedResolution] || ci.requestedResolution
                                  : '-'
                                }
                              </Typography>
                            </TableCell>
                            <TableCell>
                              {ci.finalResolution ? (
                                <Chip
                                  label={RESOLUTION_LABELS[ci.finalResolution] || ci.finalResolution}
                                  size="small"
                                  color="success"
                                  sx={{ fontSize: '0.7rem' }}
                                />
                              ) : (
                                <Typography variant="caption" color="text.disabled">
                                  Menunggu review
                                </Typography>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Detail item tidak tersedia untuk klaim ini.
                  </Typography>
                </Box>
              )}

              {/* Item notes */}
              {claim.items?.some(ci => ci.note) && (
                <Box sx={{ p: 3, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 1.5, display: 'block' }}>
                    Catatan per Item
                  </Typography>
                  <Stack spacing={1}>
                    {claim.items.filter(ci => ci.note).map((ci) => {
                      const orderItem = order?.items?.find(oi => oi.id === ci.orderItemId);
                      return (
                        <Box key={ci.id} sx={{ bgcolor: 'background.default', p: 1.5, borderRadius: 2 }}>
                          <Typography variant="caption" fontWeight={600}>
                            {orderItem?.nameSnapshot || `Item #${ci.orderItemId}`}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                            {ci.note}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Stack>
                </Box>
              )}
            </Card>

            {/* General Note */}
            {claim.note && (
              <Card sx={{ p: 3 }}>
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                  Catatan Umum
                </Typography>
                <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {claim.note}
                  </Typography>
                </Box>
              </Card>
            )}
          </Stack>
        </Grid>

        {/* Sidebar */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            {/* Order Summary */}
            {order && (
              <Card sx={{ p: 3 }}>
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>
                  Referensi Order
                </Typography>
                <Typography variant="h6" fontWeight={700} sx={{ mt: 0.5 }}>
                  {order.orderNumber}
                </Typography>

                <Divider sx={{ my: 1.5 }} />

                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Tanggal Order</Typography>
                    <Typography variant="caption" fontWeight={600}>{formatDate(order.createdAt)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Total Order</Typography>
                    <Typography variant="caption" fontWeight={600}>{formatCurrency(order.totalAmount)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Status Order</Typography>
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
                  Lihat Detail Order
                </Button>
              </Card>
            )}

            {/* Refund Info */}
            {claimRefunds.length > 0 && (
              <Card sx={{ p: 3 }}>
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>
                  Informasi Refund
                </Typography>

                <Divider sx={{ my: 1.5 }} />

                <Stack spacing={1.5}>
                  {claimRefunds.map((refund) => (
                    <Box key={refund.id} sx={{ bgcolor: 'background.default', p: 2, borderRadius: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">Jumlah</Typography>
                        <Typography variant="body2" fontWeight={700} color="success.main">
                          {formatCurrency(refund.amount)}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">Metode</Typography>
                        <Typography variant="caption" fontWeight={600}>
                          {getStatusLabel(refund.method)}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">Status</Typography>
                        <Chip
                          label={refund.status}
                          size="small"
                          color={STATUS_COLORS[refund.status] || 'default'}
                          sx={{ fontSize: '0.6rem', height: 20 }}
                        />
                      </Box>
                      {refund.paidAt && (
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="caption" color="text.secondary">Dibayar</Typography>
                          <Typography variant="caption" fontWeight={600}>{formatDate(refund.paidAt)}</Typography>
                        </Box>
                      )}
                      {refund.destinationProvider && (
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                          <Typography variant="caption" color="text.secondary">Tujuan</Typography>
                          <Typography variant="caption" fontWeight={600}>
                            {refund.destinationProvider} - {refund.destinationAccount}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  ))}
                </Stack>
              </Card>
            )}

            {/* Timeline / Info */}
            <Card sx={{ p: 3 }}>
              <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>
                Timeline
              </Typography>

              <Divider sx={{ my: 1.5 }} />

              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
                  <Box>
                    <Typography variant="caption" fontWeight={600}>Klaim Diajukan</Typography>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {formatDateTime(claim.submittedAt)}
                    </Typography>
                  </Box>
                </Box>

                {claim.updatedAt !== claim.createdAt && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'info.main' }} />
                    <Box>
                      <Typography variant="caption" fontWeight={600}>Terakhir Diperbarui</Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {formatDateTime(claim.updatedAt)}
                      </Typography>
                    </Box>
                  </Box>
                )}
              </Stack>
            </Card>

            {/* Admin Review Info */}
            <Alert
              severity="info"
              icon={<ShieldCheckIcon className="w-5 h-5" />}
              sx={{ borderRadius: 3, '& .MuiAlert-message': { fontSize: '0.8rem' } }}
            >
              <Typography variant="caption" fontWeight={600} sx={{ display: 'block', mb: 0.5 }}>
                Proses Review Manual
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Klaim ini akan/sudah direview oleh tim kami. Untuk informasi lebih lanjut, silakan hubungi CS melalui WhatsApp.
              </Typography>
            </Alert>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
