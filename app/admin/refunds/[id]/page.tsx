'use client';

import { useParams } from 'next/navigation';
import { Box, Grid, Typography, Card, Button, Stack, Divider, Chip, Breadcrumbs, Link as MuiLink, Alert } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { BanknotesIcon } from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { REFUNDS_KEY, ORDERS_KEY, CLAIMS_KEY } from '@/utils/seed';
import { RefundPayout, Order, Claim, RefundPayoutStatus } from '@/types/schema';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';

export default function AdminRefundDetailPage() {
  const params = useParams();
  const [refunds, setRefunds] = useState<RefundPayout[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);

  useEffect(() => { setRefunds(storage.get<RefundPayout[]>(REFUNDS_KEY) || []); setOrders(storage.get<Order[]>(ORDERS_KEY) || []); setClaims(storage.get<Claim[]>(CLAIMS_KEY) || []); }, []);

  const refund = useMemo(() => refunds.find(r => r.id === Number(params.id)), [refunds, params.id]);
  const order = useMemo(() => orders.find(o => o.id === refund?.orderId), [orders, refund]);
  const claim = useMemo(() => claims.find(c => c.id === refund?.claimId), [claims, refund]);

  if (!refund) return <Box sx={{ py: 10, textAlign: 'center' }}><Typography variant="h5">Refund not found</Typography><Button component={Link} href="/admin/refunds" sx={{ mt: 2 }}>Back</Button></Box>;

  const handleProcess = (status: RefundPayoutStatus) => {
    const now = new Date().toISOString();
    const updated = refunds.map(r => r.id === refund.id ? { ...r, status, ...(status === RefundPayoutStatus.PAID ? { paidAt: now } : {}), ...(status === RefundPayoutStatus.FAILED ? { failedAt: now } : {}), ...(status === RefundPayoutStatus.CANCELLED ? { cancelledAt: now } : {}), updatedAt: now } : r);
    storage.set(REFUNDS_KEY, updated);
    setRefunds(updated);
  };

  return (
    <>
      <Box sx={{ mb: 3 }}><Breadcrumbs><MuiLink component={Link} href="/admin/refunds" underline="hover" color="inherit">Refunds</MuiLink><Typography color="text.primary">#{refund.id}</Typography></Breadcrumbs></Box>
      <PageHeader title={`Refund #${refund.id}`} subtitle={`Created ${formatDateTime(refund.createdAt)}`} />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            <Card sx={{ p: 3 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Status</Typography><Chip label={getStatusLabel(refund.status)} size="small" color={STATUS_COLORS[refund.status] || 'default'} sx={{ mt: 0.5, fontWeight: 700 }} /></Grid>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Amount</Typography><Typography variant="body2" fontWeight={700} color="error.main" sx={{ mt: 0.5 }}>{formatCurrency(refund.amount)}</Typography></Grid>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Method</Typography><Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>{getStatusLabel(refund.method)}</Typography></Grid>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Paid</Typography><Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>{refund.paidAt ? formatDate(refund.paidAt) : '-'}</Typography></Grid>
              </Grid>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Admin Actions</Typography>
              <Stack direction="row" spacing={1}>
                <Button variant="contained" color="success" size="small" disabled={refund.status !== 'PENDING'} onClick={() => handleProcess(RefundPayoutStatus.PAID)}>Mark as Paid</Button>
                <Button variant="outlined" color="error" size="small" disabled={refund.status !== 'PENDING'} onClick={() => handleProcess(RefundPayoutStatus.CANCELLED)}>Cancel</Button>
              </Stack>
            </Card>

            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Destination</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}><Typography variant="caption" color="text.secondary">Account Holder</Typography><Typography variant="body2" fontWeight={600}>{refund.destinationName || '-'}</Typography></Grid>
                <Grid size={{ xs: 6 }}><Typography variant="caption" color="text.secondary">Account Number</Typography><Typography variant="body2" fontWeight={600}>{refund.destinationAccount || '-'}</Typography></Grid>
                <Grid size={{ xs: 6 }}><Typography variant="caption" color="text.secondary">Provider</Typography><Typography variant="body2" fontWeight={600}>{refund.destinationProvider || '-'}</Typography></Grid>
              </Grid>
            </Card>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            {order && <Card sx={{ p: 3 }}><Typography variant="overline" color="text.secondary" fontWeight={700}>Related Order</Typography><Divider sx={{ my: 1.5 }} /><Stack spacing={1}><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Order</Typography><Typography variant="caption" fontWeight={700}>{order.orderNumber}</Typography></Box><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Total</Typography><Typography variant="caption" fontWeight={600}>{formatCurrency(order.totalAmount)}</Typography></Box></Stack><Button component={Link} href={`/admin/orders/${order.id}`} variant="outlined" size="small" fullWidth sx={{ mt: 2 }}>View Order</Button></Card>}
            {claim && <Card sx={{ p: 3 }}><Typography variant="overline" color="text.secondary" fontWeight={700}>Related Claim</Typography><Divider sx={{ my: 1.5 }} /><Stack spacing={1}><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Claim</Typography><Typography variant="caption" fontWeight={700}>{claim.claimNumber}</Typography></Box></Stack><Button component={Link} href={`/admin/claims/${claim.id}`} variant="outlined" size="small" fullWidth sx={{ mt: 2 }}>View Claim</Button></Card>}
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
