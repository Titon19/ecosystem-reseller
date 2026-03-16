'use client';

import { Box, Grid, Typography, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, TextField, InputAdornment, MenuItem, FormControl, Select, TablePagination, Drawer, IconButton, Divider, Stack, Button } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { MagnifyingGlassIcon, FunnelIcon, EyeIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { SHIPMENTS_KEY, ORDERS_KEY } from '@/utils/seed';
import { Shipment, Order, ShipmentStatus } from '@/types/schema';
import { formatDate } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';

export default function AdminShipmentsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => { setShipments(storage.get<Shipment[]>(SHIPMENTS_KEY) || []); setOrders(storage.get<Order[]>(ORDERS_KEY) || []); }, []);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filtered = useMemo(() => shipments.filter(s => {
    const order = orders.find(o => o.id === s.orderId);
    const match = (s.waybillNumber || '').toLowerCase().includes(search.toLowerCase()) || (order?.orderNumber || '').toLowerCase().includes(search.toLowerCase());
    return match && (statusFilter === 'all' || s.status === statusFilter);
  }), [shipments, orders, search, statusFilter]);

  const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <>
      <PageHeader title="All Shipments" subtitle="Track shipments across all orders" />
      <Card sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 8 }}><TextField fullWidth placeholder="Search waybill or order..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} size="small" InputProps={{ startAdornment: <InputAdornment position="start"><MagnifyingGlassIcon className="w-5 h-5 text-slate-400" /></InputAdornment> }} /></Grid>
          <Grid size={{ xs: 12, md: 4 }}><Button fullWidth variant="outlined" onClick={() => setIsFilterOpen(true)} startIcon={<FunnelIcon className="w-4 h-4" />} sx={{ height: 40 }}>Filters</Button></Grid>
        </Grid>
      </Card>
      <Card sx={{ p: 0 }}>
        <TableContainer><Table><TableHead sx={{ bgcolor: 'background.default' }}><TableRow><TableCell>Waybill</TableCell><TableCell>Order</TableCell><TableCell>Courier</TableCell><TableCell>Provider</TableCell><TableCell>Status</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>{paged.map(s => { const order = orders.find(o => o.id === s.orderId); return (<TableRow key={s.id} hover><TableCell sx={{ fontWeight: 600 }}>{s.waybillNumber || '-'}</TableCell><TableCell>{order?.orderNumber || '-'}</TableCell><TableCell>{s.courierName || '-'}</TableCell><TableCell><Typography variant="caption">{getStatusLabel(s.provider)}</Typography></TableCell><TableCell><Chip label={getStatusLabel(s.status)} size="small" color={STATUS_COLORS[s.status] || 'default'} sx={{ fontWeight: 600, fontSize: '0.7rem' }} /></TableCell><TableCell align="right"><IconButton component={Link} href={`/admin/orders/${s.orderId}`} size="small" color="primary"><EyeIcon className="w-4 h-4" /></IconButton></TableCell></TableRow>); })}{paged.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 8 }}><Typography color="text.secondary">No shipments found.</Typography></TableCell></TableRow>}</TableBody></Table></TableContainer>
        <TablePagination rowsPerPageOptions={[5, 10, 25]} component="div" count={filtered.length} rowsPerPage={rowsPerPage} page={page} onPageChange={(_, p) => setPage(p)} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
      </Card>
      <Drawer anchor="right" open={isFilterOpen} onClose={() => setIsFilterOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 360 }, p: 0 } }}>
        <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}><Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}><Typography variant="h6" fontWeight={700}>Filters</Typography><IconButton onClick={() => setIsFilterOpen(false)} size="small"><XMarkIcon className="w-6 h-6" /></IconButton></Stack><Divider sx={{ mb: 3 }} /><Box sx={{ flexGrow: 1 }}><Typography variant="subtitle2" gutterBottom fontWeight={600}>Status</Typography><FormControl fullWidth size="small"><Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}><MenuItem value="all">All</MenuItem>{Object.values(ShipmentStatus).map(s => <MenuItem key={s} value={s}>{getStatusLabel(s)}</MenuItem>)}</Select></FormControl></Box><Box sx={{ pt: 3, borderTop: '1px solid', borderColor: 'divider' }}><Button fullWidth variant="contained" onClick={() => setIsFilterOpen(false)}>Apply</Button></Box></Box>
      </Drawer>
    </>
  );
}
