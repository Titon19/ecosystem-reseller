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
  TextField,
  InputAdornment,
  MenuItem,
  FormControl,
  TablePagination,
  Drawer,
  IconButton,
  Divider,
  Stack,
  Select,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  XMarkIcon,
  CreditCardIcon,
  ArrowsUpDownIcon,
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { ORDERS_KEY } from '@/utils/seed';
import { Order, OrderStatus } from '@/types/schema';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const data = storage.get<Order[]>(ORDERS_KEY) || [];
    setOrders(data);
  }, []);

  // State for search, sort, pagination
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortOption, setSortOption] = useState('newest');

  // State for filter drawer
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });

  const filteredOrders = useMemo(() => {
    let result = orders.filter(order => {
      const matchSearch = order.orderNumber.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || order.status === statusFilter;
      let matchDate = true;
      if (dateFilter.start) {
        matchDate = matchDate && new Date(order.createdAt) >= new Date(dateFilter.start);
      }
      if (dateFilter.end) {
        const endDate = new Date(dateFilter.end);
        endDate.setHours(23, 59, 59, 999);
        matchDate = matchDate && new Date(order.createdAt) <= endDate;
      }
      return matchSearch && matchStatus && matchDate;
    });

    result.sort((a, b) => {
      switch (sortOption) {
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'amount-desc':
          return b.totalAmount - a.totalAmount;
        case 'amount-asc':
          return a.totalAmount - b.totalAmount;
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return result;
  }, [orders, search, statusFilter, dateFilter, sortOption]);

  const paginatedOrders = useMemo(() => {
    return filteredOrders.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredOrders, page, rowsPerPage]);

  const handleResetFilters = () => {
    setStatusFilter('all');
    setDateFilter({ start: '', end: '' });
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (statusFilter !== 'all') count++;
    if (dateFilter.start || dateFilter.end) count++;
    return count;
  }, [statusFilter, dateFilter]);

  return (
    <>
      <PageHeader
        title="My Orders"
        subtitle="Manage and track your purchase history"
      />

      <Card sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 5 }}>
            <TextField
              fullWidth
              placeholder="Search by Order Number..."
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

      <Card sx={{ p: 0 }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.default' }}>
              <TableRow>
                <TableCell>Order Number</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Total Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedOrders.map((order) => (
                <TableRow key={order.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{order.orderNumber}</TableCell>
                  <TableCell>{formatDate(order.createdAt)}</TableCell>
                  <TableCell>{formatCurrency(order.totalAmount)}</TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(order.status)}
                      size="small"
                      color={STATUS_COLORS[order.status] || 'default'}
                      sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      {order.status === 'WAITING_PAYMENT' && (
                        <Button
                          component={Link}
                          href={`/orders/${order.id}`}
                          variant="contained"
                          size="small"
                          startIcon={<CreditCardIcon className="w-4 h-4" />}
                          sx={{ fontWeight: 600 }}
                        >
                          Pay
                        </Button>
                      )}
                      <IconButton
                        component={Link}
                        href={`/orders/${order.id}`}
                        size="small"
                        color="primary"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                    <Typography color="text.secondary">No orders found.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredOrders.length}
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
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Order Status</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="all">All Statuses</MenuItem>
                  {Object.values(OrderStatus).map(status => (
                    <MenuItem key={status} value={status}>{getStatusLabel(status)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Date Range</Typography>
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Start Date"
                  InputLabelProps={{ shrink: true }}
                  value={dateFilter.start}
                  onChange={(e) => {
                    setDateFilter({ ...dateFilter, start: e.target.value });
                    setPage(0);
                  }}
                />
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="End Date"
                  InputLabelProps={{ shrink: true }}
                  value={dateFilter.end}
                  onChange={(e) => {
                    setDateFilter({ ...dateFilter, end: e.target.value });
                    setPage(0);
                  }}
                />
              </Stack>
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
