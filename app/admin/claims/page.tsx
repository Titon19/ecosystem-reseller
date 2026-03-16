'use client';

import { Box, Grid, Typography, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Button, TextField, InputAdornment, MenuItem, FormControl, Select, TablePagination, Drawer, IconButton, Divider, Stack } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { MagnifyingGlassIcon, FunnelIcon, EyeIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { CLAIMS_KEY, ORDERS_KEY } from '@/utils/seed';
import { Claim, Order, ClaimStatus } from '@/types/schema';
import { formatDate } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';

export default function AdminClaimsPage() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => { setClaims(storage.get<Claim[]>(CLAIMS_KEY) || []); setOrders(storage.get<Order[]>(ORDERS_KEY) || []); }, []);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    return claims.filter(c => {
      const matchSearch = c.claimNumber.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [claims, search, statusFilter]);

  const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <>
      <PageHeader title="Claims Management" subtitle="Review and manage claims from all resellers" />
      <Card sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 8 }}><TextField fullWidth placeholder="Search claim number..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} size="small" InputProps={{ startAdornment: <InputAdornment position="start"><MagnifyingGlassIcon className="w-5 h-5 text-slate-400" /></InputAdornment> }} /></Grid>
          <Grid size={{ xs: 12, md: 4 }}><Button fullWidth variant="outlined" onClick={() => setIsFilterOpen(true)} startIcon={<FunnelIcon className="w-4 h-4" />} sx={{ height: 40 }}>Filters</Button></Grid>
        </Grid>
      </Card>

      <Card sx={{ p: 0 }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.default' }}>
              <TableRow>
                <TableCell>Claim</TableCell>
                <TableCell>Order</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paged.map((claim) => (
                <TableRow key={claim.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{claim.claimNumber}</TableCell>
                  <TableCell>{orders.find(o => o.id === claim.orderId)?.orderNumber || '-'}</TableCell>
                  <TableCell>{formatDate(claim.submittedAt)}</TableCell>
                  <TableCell><Chip label={getStatusLabel(claim.status)} size="small" color={STATUS_COLORS[claim.status] || 'default'} sx={{ fontWeight: 600, fontSize: '0.7rem' }} /></TableCell>
                  <TableCell align="right"><IconButton component={Link} href={`/admin/claims/${claim.id}`} size="small" color="primary"><EyeIcon className="w-4 h-4" /></IconButton></TableCell>
                </TableRow>
              ))}
              {paged.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 8 }}><Typography color="text.secondary">No claims found.</Typography></TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination rowsPerPageOptions={[5, 10, 25]} component="div" count={filtered.length} rowsPerPage={rowsPerPage} page={page} onPageChange={(_, p) => setPage(p)} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
      </Card>

      <Drawer anchor="right" open={isFilterOpen} onClose={() => setIsFilterOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 360 }, p: 0 } }}>
        <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}><Typography variant="h6" fontWeight={700}>Filters</Typography><IconButton onClick={() => setIsFilterOpen(false)} size="small"><XMarkIcon className="w-6 h-6" /></IconButton></Stack>
          <Divider sx={{ mb: 3 }} />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle2" gutterBottom fontWeight={600}>Status</Typography>
            <FormControl fullWidth size="small"><Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}><MenuItem value="all">All</MenuItem>{Object.values(ClaimStatus).map(s => <MenuItem key={s} value={s}>{getStatusLabel(s)}</MenuItem>)}</Select></FormControl>
          </Box>
          <Box sx={{ pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
            <Grid container spacing={2}><Grid size={{ xs: 6 }}><Button fullWidth variant="outlined" onClick={() => setStatusFilter('all')}>Reset</Button></Grid><Grid size={{ xs: 6 }}><Button fullWidth variant="contained" onClick={() => setIsFilterOpen(false)}>Apply</Button></Grid></Grid>
          </Box>
        </Box>
      </Drawer>
    </>
  );
}
