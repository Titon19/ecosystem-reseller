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
  TextField,
  InputAdornment,
  TablePagination,
  Drawer,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import {
  BanknotesIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { storage } from '@/utils/storage';
import { REFUNDS_KEY, ORDERS_KEY } from '@/utils/seed';
import { RefundPayout, Order, RefundPayoutStatus, RefundMethod } from '@/types/schema';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useState, useMemo, useEffect } from 'react';
import { MagnifyingGlassIcon, FunnelIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function RefundsPage() {
  const [refunds, setRefunds] = useState<RefundPayout[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const refundsData = storage.get<RefundPayout[]>(REFUNDS_KEY) || [];
    const ordersData = storage.get<Order[]>(ORDERS_KEY) || [];
    setRefunds(refundsData);
    setOrders(ordersData);
  }, []);
  
  // State for search and pagination
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // State for filter drawer
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');

  const filteredRefunds = useMemo(() => {
    return refunds.filter(refund => {
      const order = orders.find(o => o.id === refund.orderId);
      const matchSearch = refund.id.toString().includes(search) || 
                          (order?.orderNumber || '').toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || refund.status === statusFilter;
      const matchMethod = methodFilter === 'all' || refund.method === methodFilter;
      
      return matchSearch && matchStatus && matchMethod;
    });
  }, [refunds, orders, search, statusFilter, methodFilter]);

  const paginatedRefunds = useMemo(() => {
    return filteredRefunds.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredRefunds, page, rowsPerPage]);

  const handleResetFilters = () => {
    setStatusFilter('all');
    setMethodFilter('all');
  };

  return (
    <>
      <PageHeader 
        title="Refunds" 
        subtitle="Track your returned payments and disbursement status"
      />

      <Card sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField
              fullWidth
              placeholder="Search by Refund ID or Order Number..."
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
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
          <Grid size={{ xs: 12, md: 4 }}>
            <Button 
              fullWidth 
              variant="outlined" 
              onClick={() => setIsFilterOpen(true)}
              startIcon={<FunnelIcon className="w-4 h-4" />}
              sx={{ height: 40 }}
            >
              Advanced Filters
              {(statusFilter !== 'all' || methodFilter !== 'all') && (
                <Box component="span" sx={{ ml: 1, width: 8, height: 8, bgcolor: 'primary.main', borderRadius: '50%' }} />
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
                <TableCell>Refund ID</TableCell>
                <TableCell>Order Number</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Method</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Disbursed At</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedRefunds.map((refund) => (
                <TableRow key={refund.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>#{refund.id}</TableCell>
                  <TableCell>
                    {orders.find(o => o.id === refund.orderId)?.orderNumber || '-'}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, color: 'error.main' }}>
                    {formatCurrency(refund.amount)}
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" sx={{ textTransform: 'capitalize' }}>
                      {getStatusLabel(refund.method)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={getStatusLabel(refund.status)}
                      size="small" 
                      color={STATUS_COLORS[refund.status] || 'default'}
                      sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                    />
                  </TableCell>
                  <TableCell>
                    {refund.paidAt ? formatDate(refund.paidAt) : '-'}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      component={Link}
                      href={`/refunds/${refund.id}`}
                      size="small"
                      color="primary"
                    >
                      <EyeIcon className="w-4 h-4" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedRefunds.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                    <Typography color="text.secondary">No refunds found.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredRefunds.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_: any, newPage: number) => setPage(newPage)}
          onRowsPerPageChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Card>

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

          <Stack spacing={4} sx={{ flexGrow: 1 }}>
            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Refund Status</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={statusFilter}
                  onChange={(e: any) => {
                    setStatusFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="all">All Statuses</MenuItem>
                  {Object.values(RefundPayoutStatus).map(status => (
                    <MenuItem key={status} value={status}>{getStatusLabel(status)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Refund Method</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={methodFilter}
                  onChange={(e: any) => {
                    setMethodFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="all">All Methods</MenuItem>
                  {Object.values(RefundMethod).map(method => (
                    <MenuItem key={method} value={method}>{getStatusLabel(method)}</MenuItem>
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

