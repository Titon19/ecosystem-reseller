'use client';

import {
  Box, Grid, Typography, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, TextField, InputAdornment, TablePagination, Button, IconButton, Stack,
  Drawer, Divider, MenuItem, FormControl, Select, Snackbar, Alert,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { MagnifyingGlassIcon, EyeIcon, FunnelIcon, XMarkIcon, ArrowPathIcon, TrashIcon, ArrowUpTrayIcon } from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { CATALOG_KEY } from '@/utils/seed';
import { Product, Category, ProductGroup } from '@/types/schema';
import { formatCurrency } from '@/utils/formatters';
import { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';

export default function AdminCatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [productGroups, setProductGroups] = useState<ProductGroup[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'info' }>({ open: false, message: '', severity: 'success' });

  const loadCatalog = () => {
    const catalog = storage.get<{ categories: Category[]; productGroups: ProductGroup[]; products: Product[] }>(CATALOG_KEY);
    setProducts(catalog?.products || []);
    setCategories(catalog?.categories || []);
    setProductGroups(catalog?.productGroups || []);
  };

  useEffect(() => { loadCatalog(); }, []);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [groupFilter, setGroupFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const getGroup = useCallback((p: Product) => productGroups.find(g => g.id === p.productGroupId), [productGroups]);
  const getCategory = useCallback((p: Product) => { const g = getGroup(p); return g ? categories.find(c => c.id === g.categoryId) : undefined; }, [getGroup, categories]);

  const filteredGroups = useMemo(() => {
    if (categoryFilter === 'all') return productGroups;
    const cat = categories.find(c => c.slug === categoryFilter);
    return cat ? productGroups.filter(g => g.categoryId === cat.id) : productGroups;
  }, [categoryFilter, categories, productGroups]);

  const filtered = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
      const cat = getCategory(p);
      const matchCategory = categoryFilter === 'all' || cat?.slug === categoryFilter;
      const group = getGroup(p);
      const matchGroup = groupFilter === 'all' || group?.id === Number(groupFilter);
      const matchStatus = statusFilter === 'all' || (statusFilter === 'active' ? p.isActive : !p.isActive);
      return matchSearch && matchCategory && matchGroup && matchStatus;
    });
  }, [products, search, categoryFilter, groupFilter, statusFilter, getCategory, getGroup]);

  const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const activeFilterCount = [categoryFilter !== 'all', groupFilter !== 'all', statusFilter !== 'all'].filter(Boolean).length;

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      setSnackbar({ open: true, message: 'Catalog synced from Jubelio successfully', severity: 'success' });
    }, 2000);
  };

  const handleSoftDelete = (id: number) => {
    const catalog = storage.get<{ categories: Category[]; productGroups: ProductGroup[]; products: Product[] }>(CATALOG_KEY);
    if (!catalog) return;
    const updatedProducts = catalog.products.map(p => p.id === id ? { ...p, isActive: false } : p);
    storage.set(CATALOG_KEY, { ...catalog, products: updatedProducts });
    setProducts(updatedProducts);
    setSnackbar({ open: true, message: 'Product deactivated', severity: 'info' });
  };

  const handleRestore = (id: number) => {
    const catalog = storage.get<{ categories: Category[]; productGroups: ProductGroup[]; products: Product[] }>(CATALOG_KEY);
    if (!catalog) return;
    const updatedProducts = catalog.products.map(p => p.id === id ? { ...p, isActive: true } : p);
    storage.set(CATALOG_KEY, { ...catalog, products: updatedProducts });
    setProducts(updatedProducts);
    setSnackbar({ open: true, message: 'Product restored', severity: 'success' });
  };

  return (
    <>
      <PageHeader
        title="Product Catalog"
        subtitle="Products synced from Jubelio"
        action={
          <Button variant="contained" startIcon={<ArrowPathIcon className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />} onClick={handleSync} disabled={syncing}>
            {syncing ? 'Syncing...' : 'Sync from Jubelio'}
          </Button>
        }
      />

      <Card sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField fullWidth placeholder="Search product or SKU..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} size="small" InputProps={{ startAdornment: <InputAdornment position="start"><MagnifyingGlassIcon className="w-5 h-5 text-slate-400" /></InputAdornment> }} />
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
                <TableCell>SKU</TableCell>
                <TableCell>Product Name</TableCell>
                <TableCell>Group</TableCell>
                <TableCell>Category</TableCell>
                <TableCell align="right">Base Price</TableCell>
                <TableCell align="right">Reseller Price</TableCell>
                <TableCell align="right">Stock</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paged.map(p => {
                const group = getGroup(p);
                const cat = getCategory(p);
                const available = Math.max(0, p.stockOnHand - p.stockReserved);
                return (
                  <TableRow key={p.id} hover sx={{ opacity: p.isActive ? 1 : 0.5 }}>
                    <TableCell sx={{ fontWeight: 600 }}>{p.sku}</TableCell>
                    <TableCell>{p.name}</TableCell>
                    <TableCell><Typography variant="caption">{group?.name || '-'}</Typography></TableCell>
                    <TableCell><Chip label={cat?.name || '-'} size="small" variant="outlined" sx={{ fontSize: '0.65rem' }} /></TableCell>
                    <TableCell align="right">{formatCurrency(p.basePrice)}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>{p.defaultResellerPrice ? formatCurrency(p.defaultResellerPrice) : '-'}</TableCell>
                    <TableCell align="right"><Typography variant="body2" fontWeight={600} color={available > 10 ? 'success.main' : available > 0 ? 'warning.main' : 'error.main'}>{available}</Typography></TableCell>
                    <TableCell><Chip label={p.isActive ? 'Active' : 'Inactive'} size="small" color={p.isActive ? 'success' : 'default'} sx={{ fontSize: '0.65rem' }} /></TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <IconButton component={Link} href={`/admin/catalog/${p.id}`} size="small" color="primary"><EyeIcon className="w-4 h-4" /></IconButton>
                        {p.isActive ? (
                          <IconButton size="small" color="error" onClick={() => handleSoftDelete(p.id)}><TrashIcon className="w-4 h-4" /></IconButton>
                        ) : (
                          <IconButton size="small" color="success" onClick={() => handleRestore(p.id)}><ArrowUpTrayIcon className="w-4 h-4" /></IconButton>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
              {paged.length === 0 && <TableRow><TableCell colSpan={9} align="center" sx={{ py: 8 }}><Typography color="text.secondary">No products found.</Typography></TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination rowsPerPageOptions={[5, 10, 25]} component="div" count={filtered.length} rowsPerPage={rowsPerPage} page={page} onPageChange={(_, p) => setPage(p)} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
      </Card>

      {/* Filter Drawer */}
      <Drawer anchor="right" open={isFilterOpen} onClose={() => setIsFilterOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 360 }, p: 0 } }}>
        <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}><Typography variant="h6" fontWeight={700}>Filters</Typography><IconButton onClick={() => setIsFilterOpen(false)} size="small"><XMarkIcon className="w-6 h-6" /></IconButton></Stack>
          <Divider sx={{ mb: 3 }} />
          <Stack spacing={3} sx={{ flexGrow: 1 }}>
            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Category</Typography>
              <FormControl fullWidth size="small"><Select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setGroupFilter('all'); setPage(0); }}><MenuItem value="all">All Categories</MenuItem>{categories.map(c => <MenuItem key={c.id} value={c.slug}>{c.name}</MenuItem>)}</Select></FormControl>
            </Box>
            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Product Group</Typography>
              <FormControl fullWidth size="small"><Select value={groupFilter} onChange={(e) => { setGroupFilter(e.target.value); setPage(0); }}><MenuItem value="all">All Groups</MenuItem>{filteredGroups.map(g => <MenuItem key={g.id} value={g.id.toString()}>{g.name}</MenuItem>)}</Select></FormControl>
            </Box>
            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Status</Typography>
              <FormControl fullWidth size="small"><Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}><MenuItem value="all">All</MenuItem><MenuItem value="active">Active</MenuItem><MenuItem value="inactive">Inactive</MenuItem></Select></FormControl>
            </Box>
          </Stack>
          <Box sx={{ pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}><Button fullWidth variant="outlined" onClick={() => { setCategoryFilter('all'); setGroupFilter('all'); setStatusFilter('all'); }}>Reset</Button></Grid>
              <Grid size={{ xs: 6 }}><Button fullWidth variant="contained" onClick={() => setIsFilterOpen(false)}>Apply</Button></Grid>
            </Grid>
          </Box>
        </Box>
      </Drawer>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} variant="filled" sx={{ borderRadius: 2 }} onClose={() => setSnackbar({ ...snackbar, open: false })}>{snackbar.message}</Alert>
      </Snackbar>
    </>
  );
}
