'use client';

import {
  Box,
  Grid,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Stack,
  Divider,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import SummaryCard from '@/components/ui/SummaryCard';
import {
  ClipboardDocumentListIcon,
  BanknotesIcon,
  CheckBadgeIcon,
  ExclamationTriangleIcon,
  StarIcon,
  CreditCardIcon,
  TruckIcon,
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { AUTH_KEY, ORDERS_KEY, PAYMENTS_KEY, CLAIMS_KEY, METRICS_KEY, RESELLER_KEY, TIERS_KEY } from '@/utils/seed';
import { Order, Payment, Claim, ResellerMetricDaily, Reseller, ResellerTier, User } from '@/types/schema';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useState, useEffect } from 'react';
import Link from 'next/link';

const TIER_COLORS: Record<string, string> = {
  Bronze: '#cd7f32',
  Silver: '#a0a0a0',
  Gold: '#ffd700',
};

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [metrics, setMetrics] = useState<ResellerMetricDaily[]>([]);
  const [reseller, setReseller] = useState<Reseller | null>(null);
  const [tiers, setTiers] = useState<ResellerTier[]>([]);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setOrders(storage.get<Order[]>(ORDERS_KEY) || []);
    setPayments(storage.get<Payment[]>(PAYMENTS_KEY) || []);
    setClaims(storage.get<Claim[]>(CLAIMS_KEY) || []);
    setMetrics(storage.get<ResellerMetricDaily[]>(METRICS_KEY) || []);
    setReseller(storage.get<Reseller>(RESELLER_KEY) || null);
    setTiers(storage.get<ResellerTier[]>(TIERS_KEY) || []);
    const auth = storage.get<{ user: User }>(AUTH_KEY);
    setUser(auth?.user || null);
  }, []);

  const totalRevenue = metrics.reduce((acc, curr) => acc + curr.netRevenue, 0);
  const activeClaims = claims.filter(c => c.status !== 'COMPLETED' && c.status !== 'REJECTED').length;
  const completedOrders = orders.filter(o => o.status === 'COMPLETED').length;
  const waitingPayment = orders.filter(o => o.status === 'WAITING_PAYMENT').length;
  const currentTier = tiers.find(t => t.id === reseller?.currentTierId);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.name || 'Reseller'}`}
        subtitle={reseller ? `${reseller.companyName} — ${reseller.code}` : 'Your business overview'}
      />

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <SummaryCard
            title="Total Orders"
            value={orders.length}
            icon={ClipboardDocumentListIcon}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <SummaryCard
            title="Net Revenue"
            value={formatCurrency(totalRevenue)}
            icon={BanknotesIcon}
            color="#059669"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <SummaryCard
            title="Completed"
            value={completedOrders}
            icon={CheckBadgeIcon}
            color="#d97706"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <SummaryCard
            title="Active Claims"
            value={activeClaims}
            icon={ExclamationTriangleIcon}
            color="#dc2626"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Orders */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            <Card sx={{ p: 0 }}>
              <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle1" fontWeight={700}>Recent Orders</Typography>
                <Button component={Link} href="/orders" variant="text" size="small">View All</Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead sx={{ bgcolor: 'background.default' }}>
                    <TableRow>
                      <TableCell>Order</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.slice(0, 5).map((order) => (
                      <TableRow key={order.id} hover>
                        <TableCell>
                          <Link href={`/orders/${order.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                            <Typography variant="body2" fontWeight={600} color="primary.main">{order.orderNumber}</Typography>
                          </Link>
                        </TableCell>
                        <TableCell>{formatDate(order.createdAt)}</TableCell>
                        <TableCell>{formatCurrency(order.totalAmount)}</TableCell>
                        <TableCell>
                          <Chip
                            label={getStatusLabel(order.status)}
                            size="small"
                            color={STATUS_COLORS[order.status] || 'default'}
                            sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                    {orders.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                          <Typography variant="body2" color="text.secondary">No orders yet</Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>

            {/* Waiting Payment alert */}
            {waitingPayment > 0 && (
              <Card sx={{ p: 2.5, border: '1px solid', borderColor: 'warning.main', bgcolor: 'warning.main' + '08' }}>
                <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <CreditCardIcon className="w-5 h-5" style={{ color: '#d97706' }} />
                    <Box>
                      <Typography variant="body2" fontWeight={700}>{waitingPayment} order(s) waiting for payment</Typography>
                      <Typography variant="caption" color="text.secondary">Complete payment to process your orders</Typography>
                    </Box>
                  </Stack>
                  <Button component={Link} href="/orders" variant="outlined" size="small" color="warning">
                    View
                  </Button>
                </Stack>
              </Card>
            )}
          </Stack>
        </Grid>

        {/* Sidebar */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            {/* Tier Card */}
            <Card sx={{ p: 3, bgcolor: 'primary.dark', color: 'white', position: 'relative', overflow: 'hidden' }}>
              <Box sx={{ position: 'absolute', top: -10, right: -10, opacity: 0.1 }}>
                <StarIcon className="w-24 h-24" />
              </Box>
              <Typography variant="caption" sx={{ opacity: 0.7, letterSpacing: 1 }}>CURRENT TIER</Typography>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                <Typography variant="h5" fontWeight={800}>
                  {currentTier?.name || 'Bronze'}
                </Typography>
                {currentTier && (
                  <Chip
                    label={`Level ${currentTier.level}`}
                    size="small"
                    sx={{ bgcolor: TIER_COLORS[currentTier.name] || '#ccc', color: '#1e293b', fontWeight: 700, fontSize: '0.6rem', height: 20 }}
                  />
                )}
              </Stack>
              {currentTier?.benefitNote && (
                <Typography variant="caption" sx={{ mt: 1.5, display: 'block', opacity: 0.8 }}>
                  {currentTier.benefitNote}
                </Typography>
              )}
              <Button
                component={Link}
                href="/tier"
                variant="contained"
                fullWidth
                size="small"
                sx={{ mt: 2, bgcolor: 'white', color: 'primary.dark', '&:hover': { bgcolor: '#f1f5f9' } }}
              >
                View Tier Details
              </Button>
            </Card>

            {/* Active Claims */}
            <Card sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle2" fontWeight={700}>Active Claims</Typography>
                <Button component={Link} href="/claims" variant="text" size="small">View All</Button>
              </Box>
              <Stack spacing={1.5}>
                {claims.filter(c => c.status !== 'COMPLETED' && c.status !== 'REJECTED').slice(0, 3).map((claim) => (
                  <Box
                    key={claim.id}
                    component={Link}
                    href={`/claims/${claim.id}`}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      textDecoration: 'none',
                      color: 'inherit',
                      '&:hover': { bgcolor: 'background.default' }
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2" fontWeight={600}>{claim.claimNumber}</Typography>
                      <Chip
                        label={getStatusLabel(claim.status)}
                        size="small"
                        color={STATUS_COLORS[claim.status] || 'default'}
                        sx={{ height: 20, fontSize: '0.6rem', fontWeight: 600 }}
                      />
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      {orders.find(o => o.id === claim.orderId)?.orderNumber || '-'}
                    </Typography>
                  </Box>
                ))}
                {activeClaims === 0 && (
                  <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>No active claims</Typography>
                )}
              </Stack>
            </Card>

            {/* Quick Links */}
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2 }}>Quick Actions</Typography>
              <Stack spacing={1}>
                <Button component={Link} href="/catalog" variant="outlined" fullWidth size="small" sx={{ justifyContent: 'flex-start' }}>
                  Browse Catalog
                </Button>
                <Button component={Link} href="/leaderboard" variant="outlined" fullWidth size="small" sx={{ justifyContent: 'flex-start' }}>
                  View Leaderboard
                </Button>
                <Button component={Link} href="/profile" variant="outlined" fullWidth size="small" sx={{ justifyContent: 'flex-start' }}>
                  My Profile
                </Button>
              </Stack>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
