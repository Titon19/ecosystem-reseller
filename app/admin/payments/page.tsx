'use client';

import { Box, Grid, Typography, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, TextField, InputAdornment, MenuItem, FormControl, Select, TablePagination, Drawer, IconButton, Divider, Stack, Button } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { MagnifyingGlassIcon, FunnelIcon, EyeIcon, XMarkIcon, CreditCardIcon, ArrowsUpDownIcon } from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { PAYMENTS_KEY, ORDERS_KEY } from '@/utils/seed';
import { Payment, Order, PaymentStatus } from '@/types/schema';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => { setPayments(storage.get<Payment[]>(PAYMENTS_KEY) || []); setOrders(storage.get<Order[]>(ORDERS_KEY) || []); }, []);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filtered = useMemo(() => payments.filter(p => {
    const order = orders.find(o => o.id === p.orderId);
    const match = (p.gatewayTransactionId || '').toLowerCase().includes(search.toLowerCase()) || (order?.orderNumber || '').toLowerCase().includes(search.toLowerCase());
    return match && (statusFilter === 'all' || p.status === statusFilter);
  }), [payments, orders, search, statusFilter]);

  const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <>
      <PageHeader title="All Payments" subtitle="Payment transactions across all resellers" />
      <Card sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 8 }}><TextField fullWidth placeholder="Search transaction or order..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} size="small" InputProps={{ startAdornment: <InputAdornment position="start"><MagnifyingGlassIcon className="w-5 h-5 text-slate-400" /></InputAdornment> }} /></Grid>
          <Grid size={{ xs: 12, md: 4 }}><Button fullWidth variant="outlined" onClick={() => setIsFilterOpen(true)} startIcon={<FunnelIcon className="w-4 h-4" />} sx={{ height: 40 }}>Filters</Button></Grid>
        </Grid>
      </Card>
      <Card sx={{ p: 0 }}>
        <TableContainer><Table><TableHead sx={{ bgcolor: 'background.default' }}><TableRow><TableCell>Transaction</TableCell><TableCell>Order</TableCell><TableCell>Gateway</TableCell><TableCell>Amount</TableCell><TableCell>Date</TableCell><TableCell>Status</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>{paged.map(p => (<TableRow key={p.id} hover><TableCell sx={{ fontWeight: 600 }}>{p.gatewayTransactionId || `PAY-${p.id}`}</TableCell><TableCell>{orders.find(o => o.id === p.orderId)?.orderNumber || '-'}</TableCell><TableCell><Stack direction="row" spacing={0.5} alignItems="center"><CreditCardIcon className="w-4 h-4 text-slate-400" /><Typography variant="body2">{getStatusLabel(p.gateway)}</Typography></Stack></TableCell><TableCell sx={{ fontWeight: 700 }}>{formatCurrency(p.amount)}</TableCell><TableCell>{formatDate(p.createdAt)}</TableCell><TableCell><Chip label={getStatusLabel(p.status)} size="small" color={STATUS_COLORS[p.status] || 'default'} sx={{ fontWeight: 600, fontSize: '0.7rem' }} /></TableCell><TableCell align="right"><IconButton component={Link} href={`/admin/orders/${p.orderId}`} size="small" color="primary"><EyeIcon className="w-4 h-4" /></IconButton></TableCell></TableRow>))}{paged.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 8 }}><Typography color="text.secondary">No payments found.</Typography></TableCell></TableRow>}</TableBody></Table></TableContainer>
        <TablePagination rowsPerPageOptions={[5, 10, 25]} component="div" count={filtered.length} rowsPerPage={rowsPerPage} page={page} onPageChange={(_, p) => setPage(p)} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
      </Card>
      <Drawer anchor="right" open={isFilterOpen} onClose={() => setIsFilterOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 360 }, p: 0 } }}>
        <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}><Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}><Typography variant="h6" fontWeight={700}>Filters</Typography><IconButton onClick={() => setIsFilterOpen(false)} size="small"><XMarkIcon className="w-6 h-6" /></IconButton></Stack><Divider sx={{ mb: 3 }} /><Box sx={{ flexGrow: 1 }}><Typography variant="subtitle2" gutterBottom fontWeight={600}>Status</Typography><FormControl fullWidth size="small"><Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}><MenuItem value="all">All</MenuItem>{Object.values(PaymentStatus).map(s => <MenuItem key={s} value={s}>{getStatusLabel(s)}</MenuItem>)}</Select></FormControl></Box><Box sx={{ pt: 3, borderTop: '1px solid', borderColor: 'divider' }}><Button fullWidth variant="contained" onClick={() => setIsFilterOpen(false)}>Apply</Button></Box></Box>
      </Drawer>
    </>
  );
}
