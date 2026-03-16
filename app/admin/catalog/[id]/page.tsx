'use client';

import { useParams } from 'next/navigation';
import {
  Box, Grid, Typography, Card, Button, Stack, Divider, Chip, Breadcrumbs,
  Link as MuiLink, Alert,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { ScaleIcon, CubeIcon, TagIcon, ArchiveBoxIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { CATALOG_KEY } from '@/utils/seed';
import { Product, Category, ProductGroup, ProductTierPrice } from '@/types/schema';
import { formatCurrency } from '@/utils/formatters';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';

export default function AdminCatalogDetailPage() {
  const params = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [productGroups, setProductGroups] = useState<ProductGroup[]>([]);
  const [tierPrices, setTierPrices] = useState<ProductTierPrice[]>([]);

  useEffect(() => {
    const catalog = storage.get<{ categories: Category[]; productGroups: ProductGroup[]; products: Product[]; productTierPrices?: ProductTierPrice[] }>(CATALOG_KEY);
    setProducts(catalog?.products || []);
    setCategories(catalog?.categories || []);
    setProductGroups(catalog?.productGroups || []);
    setTierPrices(catalog?.productTierPrices || []);
  }, []);

  const product = useMemo(() => products.find(p => p.id === Number(params.id)), [products, params.id]);
  const group = productGroups.find(g => g.id === product?.productGroupId);
  const category = group ? categories.find(c => c.id === group.categoryId) : undefined;
  const productTierPrices = tierPrices.filter(tp => tp.productId === product?.id);
  const available = product ? Math.max(0, product.stockOnHand - product.stockReserved) : 0;

  if (!product) return <Box sx={{ py: 10, textAlign: 'center' }}><Typography variant="h5">Product not found</Typography><Button component={Link} href="/admin/catalog" sx={{ mt: 2 }}>Back</Button></Box>;

  const handleToggleActive = () => {
    const catalog = storage.get<{ categories: Category[]; productGroups: ProductGroup[]; products: Product[]; productTierPrices?: ProductTierPrice[] }>(CATALOG_KEY);
    if (!catalog) return;
    const updated = catalog.products.map(p => p.id === product.id ? { ...p, isActive: !p.isActive } : p);
    storage.set(CATALOG_KEY, { ...catalog, products: updated });
    setProducts(updated);
  };

  const discount = product.defaultResellerPrice && product.defaultResellerPrice < product.basePrice
    ? Math.round(((product.basePrice - product.defaultResellerPrice) / product.basePrice) * 100)
    : null;

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Breadcrumbs>
          <MuiLink component={Link} href="/admin/catalog" underline="hover" color="inherit">Catalog</MuiLink>
          <Typography color="text.primary">{product.name}</Typography>
        </Breadcrumbs>
      </Box>

      <PageHeader
        title={product.name}
        subtitle={`SKU: ${product.sku}`}
        action={
          <Stack direction="row" spacing={2}>
            <Button variant={product.isActive ? 'outlined' : 'contained'} color={product.isActive ? 'error' : 'success'} size="small" onClick={handleToggleActive}>
              {product.isActive ? 'Deactivate' : 'Restore'}
            </Button>
          </Stack>
        }
      />

      {!product.isActive && (
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>This product is currently inactive and not visible to resellers.</Alert>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            {/* Product Image + Basic Info */}
            <Card sx={{ p: 0, overflow: 'hidden' }}>
              <Grid container>
                {product.imageUrl && (
                  <Grid size={{ xs: 12, md: 4 }}>
                    <Box component="img" src={product.imageUrl} alt={product.name} sx={{ width: '100%', height: 250, objectFit: 'cover' }} />
                  </Grid>
                )}
                <Grid size={{ xs: 12, md: product.imageUrl ? 8 : 12 }}>
                  <Box sx={{ p: 3 }}>
                    <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
                      {category && <Chip label={category.name} size="small" variant="outlined" sx={{ fontSize: '0.65rem' }} />}
                      {group && <Chip label={group.name} size="small" variant="outlined" sx={{ fontSize: '0.65rem' }} />}
                      <Chip label={product.isActive ? 'Active' : 'Inactive'} size="small" color={product.isActive ? 'success' : 'default'} sx={{ fontSize: '0.65rem' }} />
                    </Stack>

                    <Typography variant="h5" fontWeight={700}>{product.name}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>SKU: {product.sku}</Typography>

                    {product.description && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 2, lineHeight: 1.7 }}>{product.description}</Typography>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </Card>

            {/* Pricing */}
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Pricing</Typography>
              <Grid container spacing={2} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary">Base Price</Typography>
                  <Typography variant="body1" fontWeight={700}>{formatCurrency(product.basePrice)}</Typography>
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary">Default Reseller Price</Typography>
                  <Typography variant="body1" fontWeight={700} color="primary.main">{product.defaultResellerPrice ? formatCurrency(product.defaultResellerPrice) : '-'}</Typography>
                </Grid>
                {discount && (
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Typography variant="caption" color="text.secondary">Discount</Typography>
                    <Typography variant="body1" fontWeight={700} color="error.main">-{discount}%</Typography>
                  </Grid>
                )}
              </Grid>

              {productTierPrices.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>Tier Pricing</Typography>
                  <Stack spacing={1}>
                    {productTierPrices.map(tp => (
                      <Box key={tp.id} sx={{ display: 'flex', justifyContent: 'space-between', bgcolor: 'background.default', p: 1.5, borderRadius: 2 }}>
                        <Typography variant="body2" fontWeight={600}>Tier #{tp.tierId}</Typography>
                        <Typography variant="body2" fontWeight={700} color="primary.main">{formatCurrency(tp.price)}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </>
              )}
            </Card>

            {/* Specifications */}
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Specifications</Typography>
              <Grid container spacing={2} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <ScaleIcon className="w-4 h-4" style={{ color: '#64748b' }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">Weight</Typography>
                      <Typography variant="body2" fontWeight={600}>{product.weightGram >= 1000 ? `${(product.weightGram / 1000).toFixed(1)} kg` : `${product.weightGram} g`}</Typography>
                    </Box>
                  </Stack>
                </Grid>
                {(product.lengthCm || product.widthCm || product.heightCm) && (
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CubeIcon className="w-4 h-4" style={{ color: '#64748b' }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">Dimensions</Typography>
                        <Typography variant="body2" fontWeight={600}>{[product.lengthCm, product.widthCm, product.heightCm].filter(Boolean).join(' x ')} cm</Typography>
                      </Box>
                    </Stack>
                  </Grid>
                )}
                {product.shippingCategory && (
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <TagIcon className="w-4 h-4" style={{ color: '#64748b' }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">Shipping Category</Typography>
                        <Typography variant="body2" fontWeight={600} sx={{ textTransform: 'capitalize' }}>{product.shippingCategory}</Typography>
                      </Box>
                    </Stack>
                  </Grid>
                )}
                <Grid size={{ xs: 6, md: 3 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <ArchiveBoxIcon className="w-4 h-4" style={{ color: '#64748b' }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">Stock</Typography>
                      <Typography variant="body2" fontWeight={600} color={available > 10 ? 'success.main' : available > 0 ? 'warning.main' : 'error.main'}>{available} available</Typography>
                      {product.stockReserved > 0 && <Typography variant="caption" color="text.disabled">({product.stockReserved} reserved)</Typography>}
                    </Box>
                  </Stack>
                </Grid>
              </Grid>
            </Card>
          </Stack>
        </Grid>

        {/* Sidebar */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            <Card sx={{ p: 3 }}>
              <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>Product Details</Typography>
              <Divider sx={{ my: 1.5 }} />
              <Stack spacing={1}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">ID</Typography><Typography variant="caption" fontWeight={700}>{product.id}</Typography></Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">SKU</Typography><Typography variant="caption" fontWeight={700}>{product.sku}</Typography></Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Slug</Typography><Typography variant="caption" fontWeight={600}>{product.slug}</Typography></Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Category</Typography><Typography variant="caption" fontWeight={600}>{category?.name || '-'}</Typography></Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Group</Typography><Typography variant="caption" fontWeight={600}>{group?.name || '-'}</Typography></Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Group ID</Typography><Typography variant="caption" fontWeight={600}>{product.productGroupId}</Typography></Box>
              </Stack>
            </Card>

            <Card sx={{ p: 3 }}>
              <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>Stock Summary</Typography>
              <Divider sx={{ my: 1.5 }} />
              <Stack spacing={1}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">On Hand</Typography><Typography variant="caption" fontWeight={700}>{product.stockOnHand}</Typography></Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Reserved</Typography><Typography variant="caption" fontWeight={700}>{product.stockReserved}</Typography></Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Available</Typography><Typography variant="caption" fontWeight={700} color={available > 0 ? 'success.main' : 'error.main'}>{available}</Typography></Box>
              </Stack>
            </Card>

            <Card sx={{ p: 3 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <ArrowPathIcon className="w-4 h-4" style={{ color: '#3b82f6' }} />
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>Sync Info</Typography>
              </Stack>
              <Divider sx={{ my: 1.5 }} />
              <Typography variant="caption" color="text.secondary">Data synced from Jubelio. Product identity and pricing are managed externally.</Typography>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
