'use client';

import { 
  Box, 
  Grid, 
  Typography, 
  Card, 
  Button, 
  Stack, 
  Divider, 
  IconButton,
  Checkbox,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { 
  MinusIcon, 
  PlusIcon, 
  TrashIcon, 
  MapPinIcon,
  CreditCardIcon
} from '@heroicons/react/24/outline';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { 
  updateQty, 
  removeItem, 
  toggleSelection, 
  setCartNote,
  setSelectedAddress 
} from '@/store/slices/cartSlice';
import { formatCurrency } from '@/utils/formatters';
import { storage, ADDRESSES_KEY } from '@/utils/storage';
import { Address } from '@/types/schema';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const cart = useSelector((state: RootState) => state.cart);
  const addresses = storage.get<Address[]>(ADDRESSES_KEY) || [];

  const selectedItems = cart.items.filter(i => i.isSelected);
  const subtotal = selectedItems.reduce((acc, curr) => acc + (curr.price * curr.qty), 0);
  const shippingFee = cart.selectedAddressId ? 15000 : 0;
  const total = subtotal + shippingFee;

  const handleCheckout = () => {
    if (!cart.selectedAddressId) {
      alert('Please select a shipping address');
      return;
    }
    router.push('/checkout');
  };

  if (cart.items.length === 0) {
    return (
      <>
        <PageHeader title="Shopping Cart" />
        <Card sx={{ p: 8, textAlign: 'center' }}>
          <Box sx={{ mb: 3 }}>
            <TrashIcon className="w-16 h-16 text-slate-300 mx-auto" />
          </Box>
          <Typography variant="h5" color="text.secondary">Your cart is empty</Typography>
          <Button component={Link} href="/catalog" variant="contained" sx={{ mt: 3, px: 4 }}>
            Browse Products
          </Button>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Shopping Cart" subtitle={`You have ${cart.items.length} items in your cart`} />

      <Grid container spacing={4}>
        {/* Left: Items List */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={2}>
            {cart.items.map((item) => (
              <Card key={item.productId} sx={{ p: 2 }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid size={{ xs: 'auto' }} sx={{ display: 'flex', alignItems: 'center' }}>
                    <Checkbox 
                      checked={item.isSelected} 
                      onChange={() => dispatch(toggleSelection(item.productId))} 
                    />
                    <Box
                      component="img"
                      src={item.productImage || 'https://via.placeholder.com/80'}
                      alt={item.productName}
                      sx={{ width: 80, height: 80, borderRadius: 2, ml: 1, objectFit: 'cover' }}
                    />
                  </Grid>
                  <Grid size={{ xs: 'grow' }} sx={{ flex: 1 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      SKU: {item.sku}
                    </Typography>
                    <Typography variant="subtitle1" fontWeight={700}>{item.productName}</Typography>
                    <Typography variant="body2" color="primary.main" fontWeight={600}>
                      {formatCurrency(item.price)}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 'auto' }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box sx={{ display: 'flex', alignItems: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                        <IconButton size="small" onClick={() => dispatch(updateQty({ productId: item.productId, qty: Math.max(1, item.qty - 1) }))}>
                          <MinusIcon className="w-4 h-4" />
                        </IconButton>
                        <Typography sx={{ px: 1.5, fontWeight: 600 }}>{item.qty}</Typography>
                        <IconButton size="small" onClick={() => dispatch(updateQty({ productId: item.productId, qty: item.qty + 1 }))}>
                          <PlusIcon className="w-4 h-4" />
                        </IconButton>
                      </Box>
                      <IconButton color="error" onClick={() => dispatch(removeItem(item.productId))}>
                        <TrashIcon className="w-5 h-5text-error" />
                      </IconButton>
                    </Stack>
                  </Grid>
                </Grid>
              </Card>
            ))}
          </Stack>

          {/* Checkout Extras */}
          <Card sx={{ mt: 3, p: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Shipping & Notes</Typography>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Shipping Address</InputLabel>
                  <Select
                    value={cart.selectedAddressId || ''}
                    label="Shipping Address"
                    onChange={(e) => dispatch(setSelectedAddress(Number(e.target.value)))}
                    startAdornment={<MapPinIcon className="w-5 h-5 mr-2 text-slate-400" />}
                  >
                    {addresses.map(addr => (
                      <MenuItem key={addr.id} value={addr.id}>
                        {addr.label} - {addr.recipient} ({addr.city})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {!cart.selectedAddressId && (
                  <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                    * Address selection is required
                  </Typography>
                )}
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Note to Seller"
                  placeholder="e.g. Please wrap securely"
                  value={cart.note}
                  onChange={(e) => dispatch(setCartNote(e.target.value))}
                />
              </Grid>
            </Grid>
          </Card>
        </Grid>

        {/* Right: Summary */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ p: 3, position: 'sticky', top: 100 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Order Summary</Typography>
            <Stack spacing={2} sx={{ mt: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography color="text.secondary">Subtotal ({selectedItems.length} items)</Typography>
                <Typography fontWeight={600}>{formatCurrency(subtotal)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography color="text.secondary">Shipping Fee</Typography>
                <Typography fontWeight={600}>{cart.selectedAddressId ? formatCurrency(shippingFee) : '-'}</Typography>
              </Box>
              <Divider />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6" fontWeight={700}>Total</Typography>
                <Typography variant="h6" fontWeight={800} color="primary.main">{formatCurrency(total)}</Typography>
              </Box>

              <Box sx={{ mt: 2 }}>
                <Alert severity="info" sx={{ py: 0, '& .MuiAlert-message': { fontSize: '0.75rem' } }}>
                  Free shipping available for Silver Tier+ (Jakarta area)
                </Alert>
              </Box>

              <Button 
                variant="contained" 
                fullWidth 
                size="large" 
                disabled={selectedItems.length === 0}
                onClick={handleCheckout}
                sx={{ mt: 2, py: 1.5, fontSize: '1.1rem', borderRadius: 2 }}
              >
                Checkout Now
              </Button>
              
              <Button component={Link} href="/catalog" variant="text" fullWidth>
                Continue Shopping
              </Button>
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
