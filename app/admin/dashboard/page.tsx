'use client';

import { Box, Grid, Typography, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Button, Stack } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import SummaryCard from '@/components/ui/SummaryCard';
import { ClipboardDocumentListIcon, BanknotesIcon, UserGroupIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { ORDERS_KEY, CLAIMS_KEY, METRICS_KEY, RESELLER_KEY } from '@/utils/seed';
import { Order, Claim, ResellerMetricDaily, Reseller } from '@/types/schema';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [metrics, setMetrics] = useState<ResellerMetricDaily[]>([]);

  useEffect(() => {
    setOrders(storage.get<Order[]>(ORDERS_KEY) || []);
    setClaims(storage.get<Claim[]>(CLAIMS_KEY) || []);
    setMetrics(storage.get<ResellerMetricDaily[]>(METRICS_KEY) || []);
  }, []);

  const totalRevenue = metrics.reduce((a, m) => a + m.grossRevenue, 0);
  const pendingClaims = claims.filter(c => c.status === 'SUBMITTED' || c.status === 'UNDER_REVIEW').length;

  return (
    <>
      <PageHeader title="Admin Dashboard" subtitle="Overview of all operations" />

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <SummaryCard title="Total Orders" value={orders.length} icon={ClipboardDocumentListIcon} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <SummaryCard title="Gross Revenue" value={formatCurrency(totalRevenue)} icon={BanknotesIcon} color="#059669" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <SummaryCard title="Resellers" value={1} icon={UserGroupIcon} color="#3b82f6" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <SummaryCard title="Pending Claims" value={pendingClaims} icon={ExclamationTriangleIcon} color="#dc2626" />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ p: 0 }}>
            <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1" fontWeight={700}>Recent Orders</Typography>
              <Button component={Link} href="/admin/orders" variant="text" size="small">View All</Button>
            </Box>
            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: 'background.default' }}>
                  <TableRow>
                    <TableCell>Order</TableCell>
                    <TableCell>Reseller</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {orders.slice(0, 5).map((order) => (
                    <TableRow key={order.id} hover>
                      <TableCell>
                        <Link href={`/admin/orders/${order.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                          <Typography variant="body2" fontWeight={600} color="primary.main">{order.orderNumber}</Typography>
                        </Link>
                      </TableCell>
                      <TableCell><Typography variant="caption">{order.resellerNameSnapshot || '-'}</Typography></TableCell>
                      <TableCell>{formatCurrency(order.totalAmount)}</TableCell>
                      <TableCell><Chip label={getStatusLabel(order.status)} size="small" color={STATUS_COLORS[order.status] || 'default'} sx={{ fontWeight: 600, fontSize: '0.7rem' }} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="subtitle2" fontWeight={700}>Pending Claims</Typography>
              <Button component={Link} href="/admin/claims" variant="text" size="small">View All</Button>
            </Box>
            <Stack spacing={1.5}>
              {claims.filter(c => c.status === 'SUBMITTED' || c.status === 'UNDER_REVIEW').slice(0, 5).map((claim) => (
                <Box key={claim.id} component={Link} href={`/admin/claims/${claim.id}`} sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', textDecoration: 'none', color: 'inherit', '&:hover': { bgcolor: 'background.default' } }}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" fontWeight={600}>{claim.claimNumber}</Typography>
                    <Chip label={getStatusLabel(claim.status)} size="small" color={STATUS_COLORS[claim.status] || 'default'} sx={{ height: 20, fontSize: '0.6rem' }} />
                  </Stack>
                </Box>
              ))}
              {pendingClaims === 0 && <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>No pending claims</Typography>}
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
