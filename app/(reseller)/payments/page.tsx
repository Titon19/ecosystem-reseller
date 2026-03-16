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
  TextField,
  InputAdornment,
  TablePagination,
  Drawer,
  IconButton,
  Divider,
  MenuItem,
  Select,
  FormControl,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import {
  CreditCardIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
  EyeIcon,
  ArrowsUpDownIcon,
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { PAYMENTS_KEY, ORDERS_KEY } from '@/utils/seed';
import { Payment, Order, PaymentStatus, PaymentGateway, PaymentChannel } from '@/types/schema';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    setPayments(storage.get<Payment[]>(PAYMENTS_KEY) || []);
    setOrders(storage.get<Order[]>(ORDERS_KEY) || []);
  }, []);

  // Search, sort, pagination
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortOption, setSortOption] = useState('newest');

  // Filter drawer
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');

  const filteredPayments = useMemo(() => {
    let result = payments.filter(payment => {
      const order = orders.find(o => o.id === payment.orderId);
      const matchSearch =
        (payment.gatewayTransactionId || '').toLowerCase().includes(search.toLowerCase()) ||
        (payment.gatewayOrderId || '').toLowerCase().includes(search.toLowerCase()) ||
        (order?.orderNumber || '').toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || payment.status === statusFilter;
      const matchChannel = channelFilter === 'all' || payment.channel === channelFilter;
      return matchSearch && matchStatus && matchChannel;
    });

    result.sort((a, b) => {
      switch (sortOption) {
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'amount-desc':
          return b.amount - a.amount;
        case 'amount-asc':
          return a.amount - b.amount;
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return result;
  }, [payments, orders, search, statusFilter, channelFilter, sortOption]);

  const paginatedPayments = useMemo(() => {
    return filteredPayments.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredPayments, page, rowsPerPage]);

  const handleResetFilters = () => {
    setStatusFilter('all');
    setChannelFilter('all');
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (statusFilter !== 'all') count++;
    if (channelFilter !== 'all') count++;
    return count;
  }, [statusFilter, channelFilter]);

  return (
    <>
      <PageHeader
        title="Payment History"
        subtitle="Review your transactions and payment statuses"
      />

      {/* Control Bar */}
      <Card sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 5 }}>
            <TextField
              fullWidth
              placeholder="Search by Transaction ID or Order Number..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MagnifyingGlassIcon className="w-5 h-5 text-slate-400" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl fullWidth size="small">
              <Select
                value={sortOption}
                onChange={(e) => {
                  setSortOption(e.target.value);
                  setPage(0);
                }}
                startAdornment={
                  <InputAdornment position="start">
                    <ArrowsUpDownIcon className="w-4 h-4 text-slate-400" />
                  </InputAdornment>
                }
                displayEmpty
              >
                <MenuItem value="newest">Newest First</MenuItem>
                <MenuItem value="oldest">Oldest First</MenuItem>
                <MenuItem value="amount-desc">Amount: High to Low</MenuItem>
                <MenuItem value="amount-asc">Amount: Low to High</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setIsFilterOpen(true)}
              startIcon={<FunnelIcon className="w-4 h-4" />}
              sx={{ height: 40, position: 'relative' }}
            >
              Filters
              {activeFilterCount > 0 && (
                <Chip
                  label={activeFilterCount}
                  size="small"
                  color="primary"
                  sx={{ position: 'absolute', top: -8, right: -8, height: 18, minWidth: 18, fontSize: '0.65rem' }}
                />
              )}
            </Button>
          </Grid>
        </Grid>
      </Card>

      {/* Table */}
      <Card sx={{ p: 0 }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.default' }}>
              <TableRow>
                <TableCell>Transaction ID</TableCell>
                <TableCell>Order Number</TableCell>
                <TableCell>Gateway</TableCell>
                <TableCell>Channel</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedPayments.map((payment) => (
                <TableRow key={payment.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>
                    {payment.gatewayTransactionId || `PAY-${payment.id}`}
                  </TableCell>
                  <TableCell>
                    {orders.find(o => o.id === payment.orderId)?.orderNumber || '-'}
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <CreditCardIcon className="w-4 h-4 text-slate-400" />
                      <Typography variant="body2">{getStatusLabel(payment.gateway)}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption">{getStatusLabel(payment.channel)}</Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{formatCurrency(payment.amount)}</TableCell>
                  <TableCell>{formatDate(payment.createdAt)}</TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(payment.status)}
                      size="small"
                      color={STATUS_COLORS[payment.status] || 'default'}
                      sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      component={Link}
                      href={`/orders/${payment.orderId}`}
                      size="small"
                      color="primary"
                    >
                      <EyeIcon className="w-4 h-4" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedPayments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                    <Typography color="text.secondary">No payments found.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredPayments.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Card>

      {/* Filter Drawer */}
      <Drawer
        anchor="right"
        open={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 360 }, p: 0 } }}
      >
        <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
            <Typography variant="h6" fontWeight={700}>Filters</Typography>
            <IconButton onClick={() => setIsFilterOpen(false)} size="small">
              <XMarkIcon className="w-6 h-6" />
            </IconButton>
          </Stack>

          <Divider sx={{ mb: 3 }} />

          <Stack spacing={3} sx={{ flexGrow: 1 }}>
            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Payment Status</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="all">All Statuses</MenuItem>
                  {Object.values(PaymentStatus).map(status => (
                    <MenuItem key={status} value={status}>{getStatusLabel(status)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Payment Channel</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={channelFilter}
                  onChange={(e) => {
                    setChannelFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="all">All Channels</MenuItem>
                  {Object.values(PaymentChannel).map(channel => (
                    <MenuItem key={channel} value={channel}>{getStatusLabel(channel)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Stack>

          <Box sx={{ pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <Button fullWidth variant="outlined" onClick={handleResetFilters}>
                  Reset
                </Button>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <Button fullWidth variant="contained" onClick={() => setIsFilterOpen(false)}>
                  Apply
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Box>
      </Drawer>
    </>
  );
}
