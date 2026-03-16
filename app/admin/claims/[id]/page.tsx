'use client';

import { useParams } from 'next/navigation';
import { Box, Grid, Typography, Card, Button, Stack, Divider, Chip, Breadcrumbs, Link as MuiLink, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Alert, MenuItem, Select, FormControl, TextField } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { storage } from '@/utils/storage';
import { CLAIMS_KEY, ORDERS_KEY } from '@/utils/seed';
import { Claim, Order, ClaimStatus, ClaimResolution } from '@/types/schema';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';

const ISSUE_LABELS: Record<string, string> = { WRONG_ITEM: 'Wrong Item', DAMAGED_ITEM: 'Damaged Item', SHORT_SHIPMENT: 'Short Shipment', OVER_SHIPMENT: 'Over Shipment', OTHER: 'Other' };
const RESOLUTION_LABELS: Record<string, string> = { REFUND_ONLY: 'Refund Only', RETURN_AND_REFUND: 'Return & Refund', RESHIP_ONLY: 'Reship Only', RETURN_AND_RESHIP: 'Return & Reship', ADJUSTMENT_ONLY: 'Adjustment Only', NO_ACTION: 'No Action' };

export default function AdminClaimDetailPage() {
  const params = useParams();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [newStatus, setNewStatus] = useState('');
  const [adminNote, setAdminNote] = useState('');

  useEffect(() => { setClaims(storage.get<Claim[]>(CLAIMS_KEY) || []); setOrders(storage.get<Order[]>(ORDERS_KEY) || []); }, []);

  const claim = useMemo(() => claims.find(c => c.id === Number(params.id)), [claims, params.id]);
  const order = useMemo(() => orders.find(o => o.id === claim?.orderId), [orders, claim]);

  if (!claim) return <Box sx={{ py: 10, textAlign: 'center' }}><Typography variant="h5">Claim not found</Typography><Button component={Link} href="/admin/claims" sx={{ mt: 2 }}>Back</Button></Box>;

  const handleUpdateStatus = () => {
    if (!newStatus) return;
    const updated = claims.map(c => c.id === claim.id ? { ...c, status: newStatus as ClaimStatus, updatedAt: new Date().toISOString() } : c);
    storage.set(CLAIMS_KEY, updated);
    setClaims(updated);
    setNewStatus('');
  };

  return (
    <>
      <Box sx={{ mb: 3 }}><Breadcrumbs><MuiLink component={Link} href="/admin/claims" underline="hover" color="inherit">Claims</MuiLink><Typography color="text.primary">{claim.claimNumber}</Typography></Breadcrumbs></Box>
      <PageHeader title={`Claim ${claim.claimNumber}`} subtitle={`Submitted ${formatDateTime(claim.submittedAt)}`} />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            {/* Status + Admin Action */}
            <Card sx={{ p: 3 }}>
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Status</Typography><Chip label={getStatusLabel(claim.status)} size="small" color={STATUS_COLORS[claim.status] || 'default'} sx={{ mt: 0.5, fontWeight: 700 }} /></Grid>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Order</Typography><MuiLink component={Link} href={`/admin/orders/${order?.id}`} variant="body2" fontWeight={600} sx={{ mt: 0.5, display: 'block' }}>{order?.orderNumber || '-'}</MuiLink></Grid>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Items</Typography><Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>{claim.items?.length || 0}</Typography></Grid>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Submitted</Typography><Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>{formatDate(claim.submittedAt)}</Typography></Grid>
              </Grid>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Admin Actions</Typography>
              <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                <FormControl size="small" sx={{ minWidth: 200 }}><Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} displayEmpty><MenuItem value="" disabled>Update status</MenuItem>{Object.values(ClaimStatus).map(s => <MenuItem key={s} value={s}>{getStatusLabel(s)}</MenuItem>)}</Select></FormControl>
                <Button variant="contained" onClick={handleUpdateStatus} disabled={!newStatus}>Update</Button>
              </Stack>
              <TextField fullWidth size="small" label="Admin Note" value={adminNote} onChange={(e) => setAdminNote(e.target.value)} multiline rows={2} placeholder="Internal note..." />
            </Card>

            {/* Claimed Items */}
            <Card sx={{ p: 0 }}>
              <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}><Typography variant="subtitle1" fontWeight={700}>Claimed Items</Typography></Box>
              {claim.items && claim.items.length > 0 ? (
                <TableContainer>
                  <Table>
                    <TableHead sx={{ bgcolor: 'background.default' }}><TableRow><TableCell>Item</TableCell><TableCell>Issue</TableCell><TableCell align="center">Qty</TableCell><TableCell>Requested</TableCell><TableCell>Final</TableCell></TableRow></TableHead>
                    <TableBody>
                      {claim.items.map(ci => {
                        const oi = order?.items?.find(i => i.id === ci.orderItemId);
                        return (
                          <TableRow key={ci.id}>
                            <TableCell><Typography variant="body2" fontWeight={600}>{oi?.nameSnapshot || `#${ci.orderItemId}`}</Typography><Typography variant="caption" color="text.secondary">{oi?.skuSnapshot}</Typography></TableCell>
                            <TableCell><Chip label={ISSUE_LABELS[ci.issueType] || ci.issueType} size="small" variant="outlined" sx={{ fontSize: '0.7rem' }} /></TableCell>
                            <TableCell align="center">{ci.qty}</TableCell>
                            <TableCell><Typography variant="caption">{ci.requestedResolution ? RESOLUTION_LABELS[ci.requestedResolution] || ci.requestedResolution : '-'}</Typography></TableCell>
                            <TableCell>{ci.finalResolution ? <Chip label={RESOLUTION_LABELS[ci.finalResolution]} size="small" color="success" sx={{ fontSize: '0.7rem' }} /> : <Typography variant="caption" color="text.disabled">Pending</Typography>}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : <Box sx={{ p: 4, textAlign: 'center' }}><Typography variant="body2" color="text.secondary">No item details</Typography></Box>}
            </Card>

            {claim.note && <Card sx={{ p: 3 }}><Typography variant="subtitle2" fontWeight={700} gutterBottom>Reseller Note</Typography><Typography variant="body2" color="text.secondary">{claim.note}</Typography></Card>}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            {order && <Card sx={{ p: 3 }}><Typography variant="overline" color="text.secondary" fontWeight={700}>Order Info</Typography><Divider sx={{ my: 1.5 }} /><Stack spacing={1}><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Order</Typography><Typography variant="caption" fontWeight={700}>{order.orderNumber}</Typography></Box><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Total</Typography><Typography variant="caption" fontWeight={600}>{formatCurrency(order.totalAmount)}</Typography></Box><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Reseller</Typography><Typography variant="caption" fontWeight={600}>{order.resellerNameSnapshot || '-'}</Typography></Box></Stack></Card>}

            <Card sx={{ p: 3 }}><Typography variant="overline" color="text.secondary" fontWeight={700}>Timeline</Typography><Divider sx={{ my: 1.5 }} /><Stack spacing={1}><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" fontWeight={600}>Submitted</Typography><Typography variant="caption" color="text.secondary">{formatDateTime(claim.submittedAt)}</Typography></Box>{claim.updatedAt !== claim.createdAt && <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" fontWeight={600}>Updated</Typography><Typography variant="caption" color="text.secondary">{formatDateTime(claim.updatedAt)}</Typography></Box>}</Stack></Card>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
