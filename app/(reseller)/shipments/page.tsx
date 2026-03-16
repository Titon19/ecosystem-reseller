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
  TablePagination,
  TextField,
  InputAdornment,
  Drawer,
  IconButton,
  Divider,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { 
  MagnifyingGlassIcon,
  MapPinIcon,
  MapIcon,
  FunnelIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { SHIPMENTS_KEY, ORDERS_KEY } from '@/utils/seed';
import { Shipment, Order } from '@/types/schema';
import { formatDate } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';

export default function ShipmentsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const shipmentsData = storage.get<Shipment[]>(SHIPMENTS_KEY) || [];
    const ordersData = storage.get<Order[]>(ORDERS_KEY) || [];
    setShipments(shipmentsData);
    setOrders(ordersData);
  }, []);
  
  // State for search and pagination
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // State for filter drawer
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [courierFilter, setCourierFilter] = useState<string>('all');

  const filteredShipments = useMemo(() => {
    return shipments.filter(shipment => {
      const order = orders.find(o => o.id === shipment.orderId);
      const matchSearch = (shipment.waybillNumber || '').toLowerCase().includes(search.toLowerCase()) || 
                          (order?.orderNumber || '').toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || shipment.status === statusFilter;
      const matchCourier = courierFilter === 'all' || shipment.courierName === courierFilter;
      
      return matchSearch && matchStatus && matchCourier;
    });
  }, [shipments, orders, search, statusFilter, courierFilter]);

  const paginatedShipments = useMemo(() => {
    return filteredShipments.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredShipments, page, rowsPerPage]);

  const handleResetFilters = () => {
    setStatusFilter('all');
    setCourierFilter('all');
  };

  return (
    <>
      <PageHeader 
        title="Shipments & Tracking" 
        subtitle="Monitor the delivery status of your active orders"
      />

      <Card sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField
              fullWidth
              placeholder="Search by Waybill or Order Number..."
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
              {(statusFilter !== 'all' || courierFilter !== 'all') && (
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
                <TableCell>Airway Bill / Receipt</TableCell>
                <TableCell>Order Number</TableCell>
                <TableCell>Courier</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Estimated / Delivered At</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedShipments.map((shipment) => (
                <TableRow key={shipment.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={700} color="primary.main">
                      {shipment.waybillNumber || 'PENDING'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {orders.find(o => o.id === shipment.orderId)?.orderNumber || '-'}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{shipment.courierName || 'Auto-assignment'}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={getStatusLabel(shipment.status)}
                      size="small" 
                      color={STATUS_COLORS[shipment.status] || 'default'}
                      sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                    />
                  </TableCell>
                  <TableCell>
                    {shipment.deliveredAt ? formatDate(shipment.deliveredAt) : 'In Transit'}
                  </TableCell>
                  <TableCell align="right">
                    <Button 
                      component={Link} 
                      href={`/orders/${shipment.orderId}`}
                      variant="text" 
                      size="small" 
                      startIcon={<MapIcon className="w-4 h-4" />}
                    >
                      Track Map
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedShipments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                    <Typography color="text.secondary">No shipments found.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredShipments.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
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
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Shipment Status</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="all">Semua Status</MenuItem>
                  <MenuItem value="PENDING">{getStatusLabel('PENDING')}</MenuItem>
                  <MenuItem value="BOOKED">{getStatusLabel('BOOKED')}</MenuItem>
                  <MenuItem value="PICKED_UP">{getStatusLabel('PICKED_UP')}</MenuItem>
                  <MenuItem value="IN_TRANSIT">{getStatusLabel('IN_TRANSIT')}</MenuItem>
                  <MenuItem value="OUT_FOR_DELIVERY">{getStatusLabel('OUT_FOR_DELIVERY')}</MenuItem>
                  <MenuItem value="DELIVERED">{getStatusLabel('DELIVERED')}</MenuItem>
                  <MenuItem value="FAILED">{getStatusLabel('FAILED')}</MenuItem>
                  <MenuItem value="RETURNED">{getStatusLabel('RETURNED')}</MenuItem>
                  <MenuItem value="CANCELLED">{getStatusLabel('CANCELLED')}</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Courier</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={courierFilter}
                  onChange={(e) => {
                    setCourierFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="all">All Couriers</MenuItem>
                  <MenuItem value="GrabExpress">GrabExpress</MenuItem>
                  <MenuItem value="GoSend">GoSend</MenuItem>
                  <MenuItem value="JNE">JNE</MenuItem>
                  <MenuItem value="SiCepat">SiCepat</MenuItem>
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
