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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Radio
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  ChatBubbleLeftRightIcon,
  FunnelIcon,
  XMarkIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import { storage } from '@/utils/storage';
import { CLAIMS_KEY, ORDERS_KEY } from '@/utils/seed';
import { Claim, Order, ClaimStatus, ClaimIssueType, OrderStatus } from '@/types/schema';
import { formatDate, formatCurrency } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ClaimsPage() {
  const router = useRouter();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const claimsData = storage.get<Claim[]>(CLAIMS_KEY) || [];
    const ordersData = storage.get<Order[]>(ORDERS_KEY) || [];
    setClaims(claimsData);
    setOrders(ordersData);
  }, []);

  // State for search and pagination
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // State for filter drawer
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [issueTypeFilter, setIssueTypeFilter] = useState<string>('all');

  // State for new claim dialog
  const [claimDialogOpen, setClaimDialogOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const eligibleOrders = useMemo(() => {
    return orders.filter(o =>
      o.status === OrderStatus.COMPLETED || o.status === OrderStatus.DELIVERED
    );
  }, [orders]);

  const filteredClaims = useMemo(() => {
    return claims.filter(claim => {
      const matchSearch = claim.claimNumber.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || claim.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [claims, search, statusFilter]);

  const paginatedClaims = useMemo(() => {
    return filteredClaims.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredClaims, page, rowsPerPage]);

  const handleResetFilters = () => {
    setStatusFilter('all');
    setIssueTypeFilter('all');
  };

  const handleWhatsAppAppeal = (claim: Claim) => {
    const order = orders.find(o => o.id === claim.orderId);
    const message = `Halo CS Ecostocks, saya ingin menanyakan status klaim ${claim.claimNumber} untuk pesanan ${order?.orderNumber || '-'}.\nStatus saat ini: ${claim.status}`;
    const url = `https://wa.me/628123456789?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleNewClaim = () => {
    setSelectedOrderId(null);
    setClaimDialogOpen(true);
  };

  const handleProceedClaim = () => {
    if (selectedOrderId) {
      router.push(`/claims/create?orderId=${selectedOrderId}`);
    }
  };

  return (
    <>
      <PageHeader
        title="Claims Management"
        subtitle="Manage product returns, damages, and shipment issues"
        action={
          <Button
            variant="contained"
            startIcon={<PlusIcon className="w-4 h-4" />}
            onClick={handleNewClaim}
          >
            New Claim
          </Button>
        }
      />

      <Card sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField
              fullWidth
              placeholder="Search by Claim Number..."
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
          <Grid size={{ xs: 12, md: 4 }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setIsFilterOpen(true)}
              startIcon={<FunnelIcon className="w-4 h-4" />}
              sx={{ height: 40 }}
            >
              Advanced Filters
              {(statusFilter !== 'all' || issueTypeFilter !== 'all') && (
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
                <TableCell>Claim Number</TableCell>
                <TableCell>Order Number</TableCell>
                <TableCell>Date Submitted</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedClaims.map((claim) => (
                <TableRow key={claim.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{claim.claimNumber}</TableCell>
                  <TableCell>
                    {orders.find(o => o.id === claim.orderId)?.orderNumber || '-'}
                  </TableCell>
                  <TableCell>{formatDate(claim.submittedAt)}</TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(claim.status)}
                      size="small"
                      color={STATUS_COLORS[claim.status] || 'default'}
                      sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      <IconButton
                        component={Link}
                        href={`/claims/${claim.id}`}
                        size="small"
                        color="primary"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </IconButton>
                      <Button
                        variant="text"
                        size="small"
                        color="primary"
                        onClick={() => handleWhatsAppAppeal(claim)}
                        startIcon={<ChatBubbleLeftRightIcon className="w-4 h-4" />}
                      >
                        Appeal via WA
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedClaims.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                    <Typography color="text.secondary">No claims found.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredClaims.length}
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

          <Stack spacing={4} sx={{ flexGrow: 1 }}>
            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Claim Status</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="all">All Statuses</MenuItem>
                  {Object.values(ClaimStatus).map(status => (
                    <MenuItem key={status} value={status}>{getStatusLabel(status)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Issue Type</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={issueTypeFilter}
                  onChange={(e) => {
                    setIssueTypeFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  {Object.values(ClaimIssueType).map(type => (
                    <MenuItem key={type} value={type}>{getStatusLabel(type)}</MenuItem>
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

      {/* Select Order for New Claim Dialog */}
      <Dialog
        open={claimDialogOpen}
        onClose={() => setClaimDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Typography variant="h6" fontWeight={700} component="span">Pilih Order</Typography>
          <IconButton onClick={() => setClaimDialogOpen(false)} size="small">
            <XMarkIcon className="w-5 h-5" />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Pilih order yang ingin diajukan klaim. Hanya order dengan status Completed atau Delivered yang bisa diklaim.
          </Typography>

          {eligibleOrders.length === 0 ? (
            <Alert severity="info">
              Tidak ada order yang eligible untuk klaim. Hanya order dengan status Completed atau Delivered yang bisa diklaim.
            </Alert>
          ) : (
            <List disablePadding>
              {eligibleOrders.map((order) => (
                <ListItemButton
                  key={order.id}
                  selected={selectedOrderId === order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                  sx={{
                    borderRadius: 2,
                    mb: 1,
                    border: '1px solid',
                    borderColor: selectedOrderId === order.id ? 'primary.main' : 'divider',
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Radio checked={selectedOrderId === order.id} size="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="body2" fontWeight={700}>{order.orderNumber}</Typography>
                        <Chip label={order.status} size="small" sx={{ fontSize: '0.65rem', height: 20 }} />
                      </Stack>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(order.createdAt)} &bull; {formatCurrency(order.totalAmount)}
                      </Typography>
                    }
                  />
                </ListItemButton>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant="outlined" onClick={() => setClaimDialogOpen(false)}>
            Batal
          </Button>
          <Button
            variant="contained"
            disabled={!selectedOrderId}
            onClick={handleProceedClaim}
          >
            Lanjutkan
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
