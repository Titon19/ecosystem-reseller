'use client';

import { 
  Box, 
  Grid, 
  Typography, 
  Card, 
  Button, 
  Stack, 
  Divider, 
  CircularProgress
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { clearCart } from '@/store/slices/cartSlice';
import { formatCurrency } from '@/utils/formatters';
import { storage, ADDRESSES_KEY } from '@/utils/storage';
import { ORDERS_KEY, PAYMENTS_KEY } from '@/utils/seed';
import { Order, Payment, OrderStatus, PaymentStatus, PaymentGateway, Address } from '@/types/schema';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const cart = useSelector((state: RootState) => state.cart);
  const [processing, setProcessing] = useState(false);

  const selectedItems = cart.items.filter(i => i.isSelected);
  const addresses = storage.get<Address[]>(ADDRESSES_KEY) || [];
  const selectedAddress = addresses.find(a => a.id === cart.selectedAddressId);

  const subtotal = selectedItems.reduce((acc, curr) => acc + (curr.price * curr.qty), 0);
  const shippingFee = 15000;
  const total = subtotal + shippingFee;

  const handlePlaceOrder = () => {
    setProcessing(true);
    const now = new Date().toISOString();
    
    // 1. Create Mock Order
    const orders = storage.get<Order[]>(ORDERS_KEY) || [];
    const newOrder: Order = {
      id: orders.length + 100,
      orderNumber: `ORD-2024-${(orders.length + 100).toString().padStart(3, '0')}`,
      resellerId: 1, // Mock current reseller
      createdByUserId: 1,
      status: OrderStatus.WAITING_PAYMENT,
      totalAmount: total,
      subtotal: subtotal,
      discountAmount: 0,
      shippingBaseAmount: shippingFee,
      shippingDiscountAmount: 0,
      shippingAmount: shippingFee,
      createdAt: now,
      updatedAt: now,
      items: selectedItems.map((item, idx) => ({
        id: idx + 1000,
        orderId: orders.length + 100,
        productId: item.productId,
        qty: item.qty,
        nameSnapshot: item.productName,
        skuSnapshot: item.sku,
        basePriceSnapshot: item.basePrice,
        resellerPriceSnapshot: item.price,
        finalUnitPriceSnapshot: item.price,
        discountAmountSnapshot: 0,
        lineSubtotalSnapshot: item.price * item.qty,
        createdAt: now,
        updatedAt: now
      }))
    };
    storage.set(ORDERS_KEY, [newOrder, ...orders]);

    // 2. Create Mock Payment
    const payments = storage.get<Payment[]>(PAYMENTS_KEY) || [];
    const newPayment: Payment = {
      id: payments.length + 100,
      orderId: newOrder.id,
      resellerId: 1,
      createdByUserId: 1,
      gateway: PaymentGateway.MIDTRANS,
      status: PaymentStatus.PENDING,
      amount: total,
      refundedAmount: 0,
      currency: 'IDR',
      createdAt: now,
      updatedAt: now
    };
    storage.set(PAYMENTS_KEY, [newPayment, ...payments]);

    // 3. Clear Cart & Redirect
    setTimeout(() => {
      dispatch(clearCart());
      router.push(`/payments/${newPayment.id}`);
    }, 2000);
  };

  if (selectedItems.length === 0) {
    router.push('/cart');
    return null;
  }

  return (
    <>
      <PageHeader title="Checkout Confirmation" subtitle="Review your order details before payment" />

      {processing ? (
        <Box sx={{ py: 10, textAlign: 'center' }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ mt: 3 }}>Creating your order...</Typography>
        </Box>
      ) : (
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Stack spacing={3}>
              {/* Shipping Review */}
              <Card sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Shipping Address</Typography>
                <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
                  <Typography fontWeight={600}>{selectedAddress?.recipient}</Typography>
                  <Typography variant="body2" color="text.secondary">{selectedAddress?.phone}</Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {selectedAddress?.addressLine}, {selectedAddress?.city}, {selectedAddress?.province}, {selectedAddress?.postalCode}
                  </Typography>
                </Box>
              </Card>

              {/* Items Review */}
              <Card sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Order Items</Typography>
                <Stack spacing={2} sx={{ mt: 2 }}>
                  {selectedItems.map((item) => (
                    <Box key={item.productId} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{item.productName}</Typography>
                        <Typography variant="caption" color="text.secondary">Quantity: {item.qty}</Typography>
                      </Box>
                      <Typography variant="body2" fontWeight={600}>{formatCurrency(item.price * item.qty)}</Typography>
                    </Box>
                  ))}
                </Stack>
              </Card>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, lg: 4 }}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Payment Summary</Typography>
              <Stack spacing={2} sx={{ mt: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography color="text.secondary">Order Subtotal</Typography>
                  <Typography fontWeight={600}>{formatCurrency(subtotal)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography color="text.secondary">Shipping Cost</Typography>
                  <Typography fontWeight={600}>{formatCurrency(shippingFee)}</Typography>
                </Box>
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6" fontWeight={700}>Total Amount</Typography>
                  <Typography variant="h6" fontWeight={800} color="primary.main">{formatCurrency(total)}</Typography>
                </Box>

                <Button 
                  variant="contained" 
                  fullWidth 
                  size="large" 
                  onClick={handlePlaceOrder}
                  sx={{ mt: 3, py: 1.8, fontSize: '1.1rem', borderRadius: 2 }}
                >
                  Confirm & Pay
                </Button>
                <Button variant="text" fullWidth onClick={() => router.back()}>
                  Back to Cart
                </Button>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      )}
    </>
  );
}
