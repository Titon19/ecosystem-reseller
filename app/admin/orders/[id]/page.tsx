'use client';

import { useParams } from 'next/navigation';
import { Box, Grid, Typography, Card, Button, Stack, Divider, Chip, Breadcrumbs, Link as MuiLink, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Alert, MenuItem, Select, FormControl } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { CreditCardIcon, TruckIcon, MapPinIcon, ClockIcon } from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { ORDERS_KEY, PAYMENTS_KEY, SHIPMENTS_KEY, CLAIMS_KEY } from '@/utils/seed';
import { Order, Payment, Shipment, Claim, OrderStatus } from '@/types/schema';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/formatters';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';

export default function AdminOrderDetailPage() {
  const params = useParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);

  useEffect(() => {
    setOrders(storage.get<Order[]>(ORDERS_KEY) || []);
    setPayments(storage.get<Payment[]>(PAYMENTS_KEY) || []);
    setShipments(storage.get<Shipment[]>(SHIPMENTS_KEY) || []);
    setClaims(storage.get<Claim[]>(CLAIMS_KEY) || []);
  }, []);

  const order = useMemo(() => orders.find(o => o.id === Number(params.id)), [orders, params.id]);
  const payment = useMemo(() => payments.find(p => p.orderId === order?.id), [payments, order]);
  const shipment = useMemo(() => shipments.find(s => s.orderId === order?.id), [shipments, order]);
  const orderClaims = useMemo(() => claims.filter(c => c.orderId === order?.id), [claims, order]);

  const [newStatus, setNewStatus] = useState('');

  if (!order) return <Box sx={{ py: 10, textAlign: 'center' }}><Typography variant="h5">Order not found</Typography><Button component={Link} href="/admin/orders" sx={{ mt: 2 }}>Back to Orders</Button></Box>;

  const handleUpdateStatus = () => {
    if (!newStatus) return;
    const updated = orders.map(o => o.id === order.id ? { ...o, status: newStatus as OrderStatus, updatedAt: new Date().toISOString() } : o);
    storage.set(ORDERS_KEY, updated);
    setOrders(updated);
    setNewStatus('');
  };

  return (
    <>
      <Box sx={{ mb: 3 }}><Breadcrumbs><MuiLink component={Link} href="/admin/orders" underline="hover" color="inherit">Orders</MuiLink><Typography color="text.primary">{order.orderNumber}</Typography></Breadcrumbs></Box>

      <PageHeader title={`Order ${order.orderNumber}`} subtitle={`${order.resellerNameSnapshot || 'Unknown Reseller'} — ${formatDateTime(order.createdAt)}`} />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            {/* Status + Admin Action */}
            <Card sx={{ p: 3 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Order Status</Typography>
                  <Chip label={getStatusLabel(order.status)} size="small" color={STATUS_COLORS[order.status] || 'default'} sx={{ mt: 0.5, fontWeight: 700 }} />
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Payment</Typography>
                  {payment ? <Chip label={getStatusLabel(payment.status)} size="small" color={STATUS_COLORS[payment.status] || 'default'} sx={{ mt: 0.5 }} /> : <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5 }}>Not Created</Typography>}
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Shipment</Typography>
                  {shipment ? <Chip label={getStatusLabel(shipment.status)} size="small" color={STATUS_COLORS[shipment.status] || 'default'} sx={{ mt: 0.5 }} /> : <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5 }}>Not Shipped</Typography>}
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Reseller</Typography>
                  <Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>{order.resellerNameSnapshot || '-'}</Typography>
                </Grid>
              </Grid>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Update Status</Typography>
              <Stack direction="row" spacing={2}>
                <FormControl size="small" sx={{ minWidth: 200 }}>
                  <Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} displayEmpty>
                    <MenuItem value="" disabled>Select new status</MenuItem>
                    {Object.values(OrderStatus).map(s => <MenuItem key={s} value={s}>{getStatusLabel(s)}</MenuItem>)}
                  </Select>
                </FormControl>
                <Button variant="contained" onClick={handleUpdateStatus} disabled={!newStatus}>Update</Button>
              </Stack>
            </Card>

            {/* Items */}
            <Card sx={{ p: 0 }}>
              <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}><Typography variant="subtitle1" fontWeight={700}>Order Items ({order.items?.length || 0})</Typography></Box>
              <TableContainer>
                <Table>
                  <TableHead sx={{ bgcolor: 'background.default' }}>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell align="right">Price</TableCell>
                      <TableCell align="center">Qty</TableCell>
                      <TableCell align="right">Subtotal</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.items?.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell><Typography variant="body2" fontWeight={600}>{item.nameSnapshot}</Typography><Typography variant="caption" color="text.secondary">{item.skuSnapshot}</Typography></TableCell>
                        <TableCell align="right">{formatCurrency(item.finalUnitPriceSnapshot)}</TableCell>
                        <TableCell align="center">{item.qty}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(item.lineSubtotalSnapshot)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Order Summary</Typography>
              <Stack spacing={1.5} sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="body2" color="text.secondary">Subtotal</Typography><Typography variant="body2" fontWeight={600}>{formatCurrency(order.subtotal)}</Typography></Box>
                {order.discountAmount > 0 && <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="body2" color="text.secondary">Discount</Typography><Typography variant="body2" fontWeight={600} color="error.main">-{formatCurrency(order.discountAmount)}</Typography></Box>}
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="body2" color="text.secondary">Shipping</Typography><Typography variant="body2" fontWeight={600}>{formatCurrency(order.shippingAmount)}</Typography></Box>
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="body1" fontWeight={700}>Total</Typography><Typography variant="body1" fontWeight={800} color="primary.main">{formatCurrency(order.totalAmount)}</Typography></Box>
              </Stack>
            </Card>

            <Card sx={{ p: 3 }}>
              <Typography variant="overline" color="text.secondary" fontWeight={700}>Timeline</Typography>
              <Divider sx={{ my: 1.5 }} />
              <Stack spacing={1}>
                {[
                  { label: 'Created', date: order.createdAt },
                  { label: 'Paid', date: order.paidAt },
                  { label: 'Processing', date: order.processingAt },
                  { label: 'Shipped', date: order.shippedAt },
                  { label: 'Delivered', date: order.deliveredAt },
                  { label: 'Completed', date: order.completedAt },
                  { label: 'Cancelled', date: order.cancelledAt },
                ].filter(e => e.date).map((event) => (
                  <Box key={event.label} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" fontWeight={600}>{event.label}</Typography>
                    <Typography variant="caption" color="text.secondary">{formatDateTime(event.date!)}</Typography>
                  </Box>
                ))}
              </Stack>
            </Card>

            {orderClaims.length > 0 && (
              <Card sx={{ p: 3 }}>
                <Typography variant="overline" color="text.secondary" fontWeight={700}>Related Claims</Typography>
                <Divider sx={{ my: 1.5 }} />
                {orderClaims.map(c => (
                  <Box key={c.id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <MuiLink component={Link} href={`/admin/claims/${c.id}`} variant="caption" fontWeight={700}>{c.claimNumber}</MuiLink>
                    <Chip label={getStatusLabel(c.status)} size="small" color={STATUS_COLORS[c.status] || 'default'} sx={{ fontSize: '0.6rem', height: 20 }} />
                  </Box>
                ))}
              </Card>
            )}
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
