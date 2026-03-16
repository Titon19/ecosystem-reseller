'use client';

import { useParams, useRouter } from 'next/navigation';
import {
  Box,
  Grid,
  Typography,
  Card,
  Button,
  Stack,
  Divider,
  IconButton,
  Breadcrumbs,
  Link as MuiLink,
  Alert,
  Chip
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import {
  MinusIcon,
  PlusIcon,
  ShoppingCartIcon,
  ScaleIcon,
  CubeIcon,
  TagIcon,
  ArchiveBoxIcon,
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { CATALOG_KEY } from '@/utils/seed';
import { Product, Category, ProductGroup } from '@/types/schema';
import { formatCurrency } from '@/utils/formatters';
import { useState, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { addToCart } from '@/store/slices/cartSlice';
import Link from 'next/link';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const catalog = storage.get<{ categories: Category[], productGroups: ProductGroup[], products: Product[] }>(CATALOG_KEY);
  const product = useMemo(() => {
    return catalog?.products.find(p => p.id === Number(params.id));
  }, [catalog, params.id]);

  const productGroup = useMemo(() => {
    return catalog?.productGroups.find(pg => pg.id === product?.productGroupId);
  }, [catalog, product]);

  const category = useMemo(() => {
    return catalog?.categories.find(c => c.id === productGroup?.categoryId);
  }, [catalog, productGroup]);

  if (!product) {
    return (
      <Box sx={{ py: 10, textAlign: 'center' }}>
        <Typography variant="h5">Product not found</Typography>
        <Button component={Link} href="/catalog" sx={{ mt: 2 }}>Back to Catalog</Button>
      </Box>
    );
  }

  const availableStock = Math.max(0, product.stockOnHand - product.stockReserved);
  const discount = product.defaultResellerPrice && product.defaultResellerPrice < product.basePrice
    ? Math.round(((product.basePrice - product.defaultResellerPrice) / product.basePrice) * 100)
    : null;

  const handleAddToCart = () => {
    dispatch(addToCart({
      id: Math.random(),
      productId: product.id,
      qty: qty,
      isSelected: true,
      productName: product.name,
      sku: product.sku,
      price: product.defaultResellerPrice || product.basePrice,
      basePrice: product.basePrice,
      productImage: product.imageUrl
    }));
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Breadcrumbs>
          <MuiLink component={Link} href="/catalog" underline="hover" color="inherit">Catalog</MuiLink>
          {category && (
            <Typography color="inherit">{category.name}</Typography>
          )}
          <Typography color="text.primary">{product.name}</Typography>
        </Breadcrumbs>
      </Box>

      <Grid container spacing={6}>
        {/* Left: Product Image */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ p: 1, borderRadius: 4, position: 'relative' }}>
            <Box
              component="img"
              src={product.imageUrl || 'https://via.placeholder.com/600'}
              alt={product.name}
              sx={{ width: '100%', height: 'auto', borderRadius: 3 }}
            />
            {discount && discount > 0 && (
              <Chip
                label={`-${discount}%`}
                color="error"
                size="small"
                sx={{ position: 'absolute', top: 16, left: 16, fontWeight: 800 }}
              />
            )}
            {availableStock <= 0 && (
              <Box sx={{
                position: 'absolute',
                top: 4,
                left: 4,
                right: 4,
                bottom: 4,
                bgcolor: 'rgba(255,255,255,0.7)',
                borderRadius: 3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Chip label="OUT OF STOCK" color="error" sx={{ fontWeight: 800 }} />
              </Box>
            )}
          </Card>
        </Grid>

        {/* Right: Product Info */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Stack spacing={3}>
            {/* Header */}
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="caption" color="primary.main" fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                  SKU: {product.sku}
                </Typography>
                {category && (
                  <Chip label={category.name} size="small" variant="outlined" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 700 }} />
                )}
              </Stack>
              <Typography variant="h3" fontWeight={700} sx={{ mt: 1 }}>
                {product.name}
              </Typography>
              {productGroup && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {productGroup.name}
                </Typography>
              )}
            </Box>

            {/* Pricing */}
            <Box>
              {product.defaultResellerPrice && product.defaultResellerPrice < product.basePrice && (
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                    Retail: {formatCurrency(product.basePrice)}
                  </Typography>
                  {discount && (
                    <Chip label={`Save ${discount}%`} size="small" color="error" sx={{ fontSize: '0.65rem', height: 20, fontWeight: 700 }} />
                  )}
                </Stack>
              )}
              <Typography variant="h4" color="primary.main" fontWeight={800} sx={{ mt: 0.5 }}>
                {formatCurrency(product.defaultResellerPrice || product.basePrice)}
              </Typography>
              <Typography variant="caption" color="success.main" fontWeight={600}>
                Reseller Tier Price applied
              </Typography>
            </Box>

            <Divider />

            {/* Description */}
            <Box>
              <Typography variant="h6" fontWeight={600} gutterBottom>Product Description</Typography>
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                {product.description || 'This is a premium eco-friendly product designed for sustainability. Made with organic materials and produced under fair trade standards. Perfect for resellers looking to offer high-quality green alternatives to their customers.'}
              </Typography>
            </Box>

            {/* Product Specs */}
            <Card variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Product Specifications</Typography>
              <Grid container spacing={2} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 6 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <ScaleIcon className="w-4 h-4" style={{ color: '#64748b' }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">Weight</Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {product.weightGram >= 1000 ? `${(product.weightGram / 1000).toFixed(1)} kg` : `${product.weightGram} g`}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>
                {(product.lengthCm || product.widthCm || product.heightCm) && (
                  <Grid size={{ xs: 6 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CubeIcon className="w-4 h-4" style={{ color: '#64748b' }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">Dimensions</Typography>
                        <Typography variant="body2" fontWeight={600}>
                          {[product.lengthCm, product.widthCm, product.heightCm].filter(Boolean).join(' x ')} cm
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
                )}
                {product.shippingCategory && (
                  <Grid size={{ xs: 6 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <TagIcon className="w-4 h-4" style={{ color: '#64748b' }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">Shipping Category</Typography>
                        <Typography variant="body2" fontWeight={600} sx={{ textTransform: 'capitalize' }}>
                          {product.shippingCategory}
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
                )}
                <Grid size={{ xs: 6 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <ArchiveBoxIcon className="w-4 h-4" style={{ color: '#64748b' }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">Stock</Typography>
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        color={availableStock > 10 ? 'success.main' : availableStock > 0 ? 'warning.main' : 'error.main'}
                      >
                        {availableStock > 0 ? `${availableStock} available` : 'Out of stock'}
                      </Typography>
                      {product.stockReserved > 0 && (
                        <Typography variant="caption" color="text.disabled">
                          ({product.stockReserved} reserved)
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                </Grid>
              </Grid>
            </Card>

            {/* Purchase Options */}
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="body2" fontWeight={600} gutterBottom>Purchase Options</Typography>

              <Stack direction="row" spacing={3} alignItems="center" sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 0.5 }}>
                  <IconButton size="small" onClick={() => setQty(Math.max(1, qty - 1))} disabled={availableStock <= 0}>
                    <MinusIcon className="w-5 h-5" />
                  </IconButton>
                  <Typography sx={{ px: 2, fontWeight: 700 }}>{qty}</Typography>
                  <IconButton size="small" onClick={() => setQty(Math.min(availableStock, qty + 1))} disabled={availableStock <= 0}>
                    <PlusIcon className="w-5 h-5" />
                  </IconButton>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  of <strong>{availableStock}</strong> available
                </Typography>
              </Stack>

              <Stack spacing={2} sx={{ mt: 3 }}>
                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  startIcon={<ShoppingCartIcon className="w-5 h-5" />}
                  onClick={handleAddToCart}
                  disabled={availableStock <= 0}
                  sx={{ py: 1.8, fontSize: '1rem', borderRadius: 2 }}
                >
                  {availableStock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </Button>
                {added && (
                  <Alert severity="success" sx={{ borderRadius: 2 }}>
                    Product added to cart successfully!
                  </Alert>
                )}
                <Button
                  variant="outlined"
                  size="large"
                  fullWidth
                  onClick={() => router.push('/cart')}
                >
                  Go to Cart
                </Button>
              </Stack>
            </Box>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
