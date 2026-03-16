'use client';

import { Box, Grid, Typography, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Button, TextField, InputAdornment, TablePagination, IconButton, Stack, Drawer, Divider, MenuItem, FormControl, Select } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { MagnifyingGlassIcon, EyeIcon, FunnelIcon, XMarkIcon, PlusIcon } from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { RESELLERS_KEY, TIERS_KEY } from '@/utils/seed';
import { Reseller, ResellerTier, ResellerStatus } from '@/types/schema';
import { formatDate } from '@/utils/formatters';
import { getStatusLabel } from '@/utils/constants';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';

const STATUS_COLOR: Record<string, 'success' | 'warning' | 'error' | 'default'> = { APPROVED: 'success', PENDING: 'warning', REJECTED: 'error', SUSPENDED: 'error' };

export default function AdminResellersPage() {
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [tiers, setTiers] = useState<ResellerTier[]>([]);

  useEffect(() => {
    setResellers(storage.get<Reseller[]>(RESELLERS_KEY) || []);
    setTiers(storage.get<ResellerTier[]>(TIERS_KEY) || []);
  }, []);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [tierFilter, setTierFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    return resellers.filter(r => {
      const matchSearch = r.companyName.toLowerCase().includes(search.toLowerCase()) || r.code.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchTier = tierFilter === 'all' || r.currentTierId?.toString() === tierFilter;
      return matchSearch && matchStatus && matchTier;
    });
  }, [resellers, search, statusFilter, tierFilter]);

  const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (statusFilter !== 'all') c++;
    if (tierFilter !== 'all') c++;
    return c;
  }, [statusFilter, tierFilter]);

  const handleDelete = (id: number) => {
    const updated = resellers.filter(r => r.id !== id);
    storage.set(RESELLERS_KEY, updated);
    setResellers(updated);
  };

  return (
    <>
      <PageHeader
        title="Resellers"
        subtitle="Manage reseller accounts"
        action={
          <Button component={Link} href="/admin/resellers/create" variant="contained" startIcon={<PlusIcon className="w-4 h-4" />}>
            Add Reseller
          </Button>
        }
      />

      <Card sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField fullWidth placeholder="Search company or code..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} size="small" InputProps={{ startAdornment: <InputAdornment position="start"><MagnifyingGlassIcon className="w-5 h-5 text-slate-400" /></InputAdornment> }} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Button fullWidth variant="outlined" onClick={() => setIsFilterOpen(true)} startIcon={<FunnelIcon className="w-4 h-4" />} sx={{ height: 40, position: 'relative' }}>
              Filters
              {activeFilterCount > 0 && <Chip label={activeFilterCount} size="small" color="primary" sx={{ position: 'absolute', top: -8, right: -8, height: 18, minWidth: 18, fontSize: '0.65rem' }} />}
            </Button>
          </Grid>
        </Grid>
      </Card>

      <Card sx={{ p: 0 }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.default' }}>
              <TableRow>
                <TableCell>Code</TableCell>
                <TableCell>Company</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Tier</TableCell>
                <TableCell>Leaderboard</TableCell>
                <TableCell>Registered</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paged.map((r) => {
                const tier = tiers.find(t => t.id === r.currentTierId);
                return (
                  <TableRow key={r.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{r.code}</TableCell>
                    <TableCell>{r.companyName}</TableCell>
                    <TableCell><Chip label={getStatusLabel(r.status)} size="small" color={STATUS_COLOR[r.status] || 'default'} sx={{ fontWeight: 600, fontSize: '0.7rem' }} /></TableCell>
                    <TableCell>{tier?.name || '-'}</TableCell>
                    <TableCell><Typography variant="caption" color={r.isLeaderboardEligible ? 'success.main' : 'text.disabled'}>{r.isLeaderboardEligible ? 'Eligible' : 'No'}</Typography></TableCell>
                    <TableCell>{formatDate(r.createdAt)}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <IconButton component={Link} href={`/admin/resellers/${r.id}`} size="small" color="primary"><EyeIcon className="w-4 h-4" /></IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
              {paged.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 8 }}><Typography color="text.secondary">No resellers found.</Typography></TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination rowsPerPageOptions={[5, 10, 25]} component="div" count={filtered.length} rowsPerPage={rowsPerPage} page={page} onPageChange={(_, p) => setPage(p)} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
      </Card>

      <Drawer anchor="right" open={isFilterOpen} onClose={() => setIsFilterOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 360 }, p: 0 } }}>
        <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}><Typography variant="h6" fontWeight={700}>Filters</Typography><IconButton onClick={() => setIsFilterOpen(false)} size="small"><XMarkIcon className="w-6 h-6" /></IconButton></Stack>
          <Divider sx={{ mb: 3 }} />
          <Stack spacing={3} sx={{ flexGrow: 1 }}>
            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Status</Typography>
              <FormControl fullWidth size="small"><Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}><MenuItem value="all">All Statuses</MenuItem>{Object.values(ResellerStatus).map(s => <MenuItem key={s} value={s}>{getStatusLabel(s)}</MenuItem>)}</Select></FormControl>
            </Box>
            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Tier</Typography>
              <FormControl fullWidth size="small"><Select value={tierFilter} onChange={(e) => { setTierFilter(e.target.value); setPage(0); }}><MenuItem value="all">All Tiers</MenuItem>{tiers.map(t => <MenuItem key={t.id} value={t.id.toString()}>{t.name}</MenuItem>)}<MenuItem value="none">No Tier</MenuItem></Select></FormControl>
            </Box>
          </Stack>
          <Box sx={{ pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}><Button fullWidth variant="outlined" onClick={() => { setStatusFilter('all'); setTierFilter('all'); }}>Reset</Button></Grid>
              <Grid size={{ xs: 6 }}><Button fullWidth variant="contained" onClick={() => setIsFilterOpen(false)}>Apply</Button></Grid>
            </Grid>
          </Box>
        </Box>
      </Drawer>
    </>
  );
}
