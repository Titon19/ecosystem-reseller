'use client';

import { useParams } from 'next/navigation';
import { Box, Grid, Typography, Card, Button, Stack, Divider, Chip, Breadcrumbs, Link as MuiLink, MenuItem, Select, FormControl, Alert } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { storage } from '@/utils/storage';
import { RESELLERS_KEY, TIERS_KEY, ORDERS_KEY } from '@/utils/seed';
import { Reseller, ResellerTier, Order } from '@/types/schema';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { getStatusLabel, STATUS_COLORS } from '@/utils/constants';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';

export default function AdminResellerDetailPage() {
  const params = useParams();
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [tiers, setTiers] = useState<ResellerTier[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedTier, setSelectedTier] = useState('');

  useEffect(() => {
    setResellers(storage.get<Reseller[]>(RESELLERS_KEY) || []);
    setTiers(storage.get<ResellerTier[]>(TIERS_KEY) || []);
    setOrders(storage.get<Order[]>(ORDERS_KEY) || []);
  }, []);

  const reseller = useMemo(() => resellers.find(r => r.id === Number(params.id)), [resellers, params.id]);
  const currentTier = tiers.find(t => t.id === reseller?.currentTierId);
  const resellerOrders = orders.filter(o => o.resellerId === reseller?.id);
  const totalRevenue = resellerOrders.reduce((a, o) => a + o.totalAmount, 0);

  if (!reseller) return <Box sx={{ py: 10, textAlign: 'center' }}><Typography variant="h5">Reseller not found</Typography><Button component={Link} href="/admin/resellers" sx={{ mt: 2 }}>Back</Button></Box>;

  const handleStatusUpdate = (status: string) => {
    const updated = resellers.map(r => r.id === reseller.id ? { ...r, status: status as Reseller['status'], updatedAt: new Date().toISOString() } : r);
    storage.set(RESELLERS_KEY, updated);
    setResellers(updated);
  };

  const handleAssignTier = () => {
    if (!selectedTier) return;
    const updated = resellers.map(r => r.id === reseller.id ? { ...r, currentTierId: Number(selectedTier), currentTierAssignedAt: new Date().toISOString(), updatedAt: new Date().toISOString() } : r);
    storage.set(RESELLERS_KEY, updated);
    setResellers(updated);
    setSelectedTier('');
  };

  const handleDelete = () => {
    const updated = resellers.filter(r => r.id !== reseller.id);
    storage.set(RESELLERS_KEY, updated);
    window.location.href = '/admin/resellers';
  };

  return (
    <>
      <Box sx={{ mb: 3 }}><Breadcrumbs><MuiLink component={Link} href="/admin/resellers" underline="hover" color="inherit">Resellers</MuiLink><Typography color="text.primary">{reseller.companyName}</Typography></Breadcrumbs></Box>
      <PageHeader title={reseller.companyName} subtitle={`${reseller.code} — Registered ${formatDate(reseller.createdAt)}`} />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Reseller Information</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Status</Typography><Chip label={getStatusLabel(reseller.status)} size="small" color={reseller.status === 'APPROVED' ? 'success' : reseller.status === 'PENDING' ? 'warning' : 'error'} sx={{ mt: 0.5, fontWeight: 700 }} /></Grid>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Tier</Typography><Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>{currentTier?.name || 'None'}</Typography></Grid>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Orders</Typography><Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>{resellerOrders.length}</Typography></Grid>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Revenue</Typography><Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>{formatCurrency(totalRevenue)}</Typography></Grid>
                <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Leaderboard</Typography><Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>{reseller.isLeaderboardEligible ? 'Eligible' : 'Not Eligible'}</Typography></Grid>
                {reseller.approvedAt && <Grid size={{ xs: 6, md: 3 }}><Typography variant="caption" color="text.secondary" display="block">Approved</Typography><Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>{formatDate(reseller.approvedAt)}</Typography></Grid>}
                {reseller.rejectedReason && <Grid size={{ xs: 12 }}><Typography variant="caption" color="text.secondary" display="block">Rejected Reason</Typography><Typography variant="body2" color="error.main" sx={{ mt: 0.5 }}>{reseller.rejectedReason}</Typography></Grid>}
                {reseller.notes && <Grid size={{ xs: 12 }}><Typography variant="caption" color="text.secondary" display="block">Notes</Typography><Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{reseller.notes}</Typography></Grid>}
              </Grid>
            </Card>

            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Admin Actions</Typography>
              <Stack spacing={3}>
                <Box>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>Update Status</Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {['APPROVED', 'PENDING', 'SUSPENDED', 'REJECTED'].map(s => (
                      <Button key={s} variant={reseller.status === s ? 'contained' : 'outlined'} size="small" color={s === 'APPROVED' ? 'success' : s === 'SUSPENDED' || s === 'REJECTED' ? 'error' : 'warning'} onClick={() => handleStatusUpdate(s)} disabled={reseller.status === s}>
                        {getStatusLabel(s)}
                      </Button>
                    ))}
                  </Stack>
                </Box>
                <Divider />
                <Box>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>Assign Tier</Typography>
                  <Stack direction="row" spacing={2}>
                    <FormControl size="small" sx={{ minWidth: 200 }}><Select value={selectedTier} onChange={(e) => setSelectedTier(e.target.value)} displayEmpty><MenuItem value="" disabled>Select tier</MenuItem>{tiers.map(t => <MenuItem key={t.id} value={t.id.toString()}>{t.name} (Level {t.level})</MenuItem>)}</Select></FormControl>
                    <Button variant="contained" disabled={!selectedTier} onClick={handleAssignTier}>Assign</Button>
                  </Stack>
                </Box>
                <Divider />
                <Box>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>Danger Zone</Typography>
                  <Button variant="outlined" color="error" size="small" onClick={handleDelete}>Delete Reseller</Button>
                </Box>
              </Stack>
            </Card>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            <Card sx={{ p: 3 }}><Typography variant="overline" color="text.secondary" fontWeight={700}>Details</Typography><Divider sx={{ my: 1.5 }} /><Stack spacing={1}><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">ID</Typography><Typography variant="caption" fontWeight={700}>{reseller.id}</Typography></Box><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Code</Typography><Typography variant="caption" fontWeight={700}>{reseller.code}</Typography></Box><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Owner User ID</Typography><Typography variant="caption" fontWeight={600}>{reseller.ownerUserId}</Typography></Box><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Created</Typography><Typography variant="caption" fontWeight={600}>{formatDate(reseller.createdAt)}</Typography></Box></Stack></Card>

            {resellerOrders.length > 0 && <Card sx={{ p: 3 }}><Typography variant="overline" color="text.secondary" fontWeight={700}>Order Breakdown</Typography><Divider sx={{ my: 1.5 }} /><Stack spacing={0.5}>{['WAITING_PAYMENT', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'CANCELLED'].map(s => { const count = resellerOrders.filter(o => o.status === s).length; if (count === 0) return null; return <Box key={s} sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption">{getStatusLabel(s)}</Typography><Typography variant="caption" fontWeight={700}>{count}</Typography></Box>; })}</Stack></Card>}
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
