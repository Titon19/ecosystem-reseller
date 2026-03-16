'use client';

import {
  Box,
  Grid,
  Typography,
  Card,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Button,
  CardMedia,
  CardContent,
  CardActions,
  Pagination,
  Stack,
  Drawer,
  IconButton,
  Divider,
  Slider,
  FormControlLabel,
  Checkbox,
  Chip,
  Tooltip,
  Snackbar,
  Alert,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  ShoppingCartIcon,
  XMarkIcon,
  ArrowsUpDownIcon,
  ScaleIcon,
  CubeIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { CATALOG_KEY } from '@/utils/seed';
import { Product, Category, ProductGroup } from '@/types/schema';
import { formatCurrency } from '@/utils/formatters';
import { useState, useMemo, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { addToCart } from '@/store/slices/cartSlice';
import Link from 'next/link';

export default function CatalogPage() {
  const dispatch = useDispatch();
  const [snackbar, setSnackbar] = useState<{ open: boolean; name: string }>({ open: false, name: '' });
  const catalog = storage.get<{ categories: Category[], productGroups: ProductGroup[], products: Product[] }>(CATALOG_KEY);
  const products = catalog?.products || [];
  const categories = catalog?.categories || [];
  const productGroups = catalog?.productGroups || [];

  // Lookup helpers
  const getProductGroup = useCallback((product: Product) => {
    return productGroups.find(pg => pg.id === product.productGroupId);
  }, [productGroups]);

  const getCategory = useCallback((product: Product) => {
    const group = getProductGroup(product);
    return group ? categories.find(c => c.id === group.categoryId) : undefined;
  }, [productGroups, categories]);

  // Basic Filter & Pagination State
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [sortOption, setSortOption] = useState('newest');

  // Advanced Filter State
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [priceRange, setPriceRange] = useState<number[]>([0, 500000]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [productGroupFilter, setProductGroupFilter] = useState('all');

  // Product groups filtered by selected category
  const filteredProductGroups = useMemo(() => {
    if (category === 'all') return productGroups;
    const cat = categories.find(c => c.slug === category);
    return cat ? productGroups.filter(pg => pg.categoryId === cat.id) : productGroups;
  }, [category, categories, productGroups]);

  const filteredProducts = useMemo(() => {
    let result = products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                          p.sku.toLowerCase().includes(search.toLowerCase());
      const cat = getCategory(p);
      const matchCategory = category === 'all' || cat?.slug === category;
      const group = getProductGroup(p);
      const matchGroup = productGroupFilter === 'all' || group?.id === Number(productGroupFilter);

      const price = p.defaultResellerPrice || p.basePrice;
      const matchPrice = price >= priceRange[0] && price <= priceRange[1];
      const matchStock = !inStockOnly || p.stockOnHand > 0;

      return matchSearch && matchCategory && matchGroup && matchPrice && matchStock;
    });

    result.sort((a, b) => {
      const priceA = a.defaultResellerPrice || a.basePrice;
      const priceB = b.defaultResellerPrice || b.basePrice;

      switch (sortOption) {
        case 'price-asc': return priceA - priceB;
        case 'price-desc': return priceB - priceA;
        case 'name-asc': return a.name.localeCompare(b.name);
        case 'name-desc': return b.name.localeCompare(a.name);
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return result;
  }, [products, search, category, getCategory, getProductGroup, productGroupFilter, sortOption, priceRange, inStockOnly]);

  const pagedProducts = filteredProducts.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleResetFilters = () => {
    setPriceRange([0, 500000]);
    setInStockOnly(false);
    setCategory('all');
    setProductGroupFilter('all');
    setSearch('');
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (category !== 'all') count++;
    if (productGroupFilter !== 'all') count++;
    if (priceRange[0] > 0 || priceRange[1] < 500000) count++;
    if (inStockOnly) count++;
    return count;
  }, [category, productGroupFilter, priceRange, inStockOnly]);

  const getDiscountPercent = (product: Product): number | null => {
    if (!product.defaultResellerPrice || product.defaultResellerPrice >= product.basePrice) return null;
    return Math.round(((product.basePrice - product.defaultResellerPrice) / product.basePrice) * 100);
  };

  const getAvailableStock = (product: Product): number => {
    return Math.max(0, product.stockOnHand - product.stockReserved);
  };

  return (
    <>
      <PageHeader
        title="Product Catalog"
        subtitle="Browse and order eco-friendly products"
      />

      {/* Control Bar */}
      <Card sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              placeholder="Search products or SKU..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MagnifyingGlassIcon className="w-5 h-5 text-slate-400" />
                  </InputAdornment>
                ),
              }}
              size="small"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Sort By</InputLabel>
              <Select
                value={sortOption}
                label="Sort By"
                onChange={(e) => setSortOption(e.target.value)}
                startAdornment={
                  <InputAdornment position="start">
                    <ArrowsUpDownIcon className="w-4 h-4 text-slate-400" />
                  </InputAdornment>
                }
              >
                <MenuItem value="newest">Newest First</MenuItem>
                <MenuItem value="price-asc">Price: Low to High</MenuItem>
                <MenuItem value="price-desc">Price: High to Low</MenuItem>
                <MenuItem value="name-asc">Name: A-Z</MenuItem>
                <MenuItem value="name-desc">Name: Z-A</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setIsFilterOpen(true)}
              startIcon={<FunnelIcon className="w-4 h-4" />}
              sx={{ height: 40, position: 'relative' }}
            >
              Filters
              {activeFilterCount > 0 && (
                <Chip
                  label={activeFilterCount}
                  size="small"
                  color="primary"
                  sx={{
                    position: 'absolute',
                    top: -8,
                    right: -8,
                    height: 18,
                    minWidth: 18,
                    fontSize: '0.65rem'
                  }}
                />
              )}
            </Button>
          </Grid>
        </Grid>
      </Card>

      {/* Items per page and count */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary" fontWeight={500}>
          Showing {Math.min((page - 1) * itemsPerPage + 1, filteredProducts.length)} - {Math.min(page * itemsPerPage, filteredProducts.length)} of {filteredProducts.length} products
        </Typography>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Typography variant="caption" color="text.secondary">Items per page:</Typography>
          <Select
            size="small"
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setPage(1);
            }}
            sx={{ height: 28, fontSize: '0.75rem' }}
          >
            <MenuItem value={12}>12</MenuItem>
            <MenuItem value={24}>24</MenuItem>
            <MenuItem value={48}>48</MenuItem>
          </Select>
        </Stack>
      </Box>

      {/* Product Grid */}
      <Grid container spacing={3}>
        {pagedProducts.map((product) => {
          const group = getProductGroup(product);
          const cat = getCategory(product);
          const discount = getDiscountPercent(product);
          const available = getAvailableStock(product);

          return (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={product.id}>
              <Card sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 4,
                overflow: 'hidden',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
                }
              }}>
                <Box sx={{ position: 'relative', pt: '75%', overflow: 'hidden' }}>
                  <CardMedia
                    component="img"
                    image={product.imageUrl || 'https://via.placeholder.com/400x300'}
                    alt={product.name}
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                  {/* Discount badge */}
                  {discount && discount > 0 && (
                    <Chip
                      label={`-${discount}%`}
                      size="small"
                      color="error"
                      sx={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        fontWeight: 800,
                        fontSize: '0.7rem',
                        height: 22,
                      }}
                    />
                  )}
                  {/* Out of stock overlay */}
                  {available <= 0 && (
                    <Box sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      bgcolor: 'rgba(255,255,255,0.7)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Chip label="OUT OF STOCK" color="error" size="small" sx={{ fontWeight: 800 }} />
                    </Box>
                  )}
                </Box>
                <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
                  {/* SKU + Category */}
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ letterSpacing: 0.5 }}>
                      {product.sku}
                    </Typography>
                    <Chip
                      label={cat?.name || 'Product'}
                      size="small"
                      variant="outlined"
                      sx={{ height: 18, fontSize: '0.6rem', fontWeight: 700 }}
                    />
                  </Stack>

                  {/* Product Name */}
                  <Typography
                    variant="body1"
                    fontWeight={700}
                    sx={{
                      height: 48,
                      lineHeight: 1.3,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical'
                    }}
                  >
                    {product.name}
                  </Typography>

                  {/* Product Group */}
                  {group && (
                    <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.25 }}>
                      {group.name}
                    </Typography>
                  )}

                  {/* Pricing */}
                  <Box sx={{ mt: 1.5 }}>
                    {product.defaultResellerPrice && product.defaultResellerPrice < product.basePrice && (
                      <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through', fontSize: '0.75rem', opacity: 0.7 }}>
                        {formatCurrency(product.basePrice)}
                      </Typography>
                    )}
                    <Typography variant="h6" color="primary.main" fontWeight={800}>
                      {formatCurrency(product.defaultResellerPrice || product.basePrice)}
                    </Typography>
                  </Box>

                  {/* Stock + Weight row */}
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1 }}>
                    <Typography
                      variant="caption"
                      sx={{
                        color: available > 10 ? 'success.main' : available > 0 ? 'warning.main' : 'error.main',
                        fontWeight: 700
                      }}
                    >
                      {available > 0 ? `Stock: ${available}` : 'Unavailable'}
                    </Typography>
                    <Tooltip title={`Weight: ${product.weightGram}g`} arrow>
                      <Stack direction="row" spacing={0.3} alignItems="center">
                        <ScaleIcon className="w-3 h-3" style={{ color: '#94a3b8' }} />
                        <Typography variant="caption" color="text.disabled">
                          {product.weightGram >= 1000 ? `${(product.weightGram / 1000).toFixed(1)}kg` : `${product.weightGram}g`}
                        </Typography>
                      </Stack>
                    </Tooltip>
                  </Stack>

                  {/* Dimensions if available */}
                  {(product.lengthCm || product.widthCm || product.heightCm) && (
                    <Stack direction="row" spacing={0.3} alignItems="center" sx={{ mt: 0.5 }}>
                      <CubeIcon className="w-3 h-3" style={{ color: '#94a3b8' }} />
                      <Typography variant="caption" color="text.disabled">
                        {[product.lengthCm, product.widthCm, product.heightCm].filter(Boolean).join(' x ')} cm
                      </Typography>
                    </Stack>
                  )}
                </CardContent>
                <CardActions sx={{ p: 2, pt: 0, gap: 1 }}>
                  <Button
                    component={Link}
                    href={`/catalog/${product.id}`}
                    variant="outlined"
                    startIcon={<EyeIcon className="w-4 h-4" />}
                    sx={{
                      flexGrow: 1,
                      borderRadius: 2,
                      py: 0.8,
                      fontWeight: 600,
                      textTransform: 'none',
                    }}
                  >
                    Detail
                  </Button>
                  <IconButton
                    color="primary"
                    disabled={available <= 0}
                    onClick={() => {
                      dispatch(addToCart({
                        id: Math.random(),
                        productId: product.id,
                        qty: 1,
                        isSelected: true,
                        productName: product.name,
                        sku: product.sku,
                        price: product.defaultResellerPrice || product.basePrice,
                        basePrice: product.basePrice,
                        productImage: product.imageUrl,
                      }));
                      setSnackbar({ open: true, name: product.name });
                    }}
                    sx={{
                      border: '1px solid',
                      borderColor: 'primary.main',
                      borderRadius: 2,
                      '&.Mui-disabled': { borderColor: 'divider' },
                    }}
                  >
                    <ShoppingCartIcon className="w-5 h-5" />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Pagination */}
      <Box sx={{ mt: 8, display: 'flex', justifyContent: 'center' }}>
        <Pagination
          count={Math.ceil(filteredProducts.length / itemsPerPage)}
          page={page}
          onChange={(_, v) => {
            setPage(v);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          color="primary"
          size="large"
          sx={{
            '& .MuiPaginationItem-root': {
              fontWeight: 700,
              borderRadius: 2
            }
          }}
        />
      </Box>

      {filteredProducts.length === 0 && (
        <Box sx={{ py: 15, textAlign: 'center' }}>
          <Box sx={{ mb: 2 }}>
            <FunnelIcon className="w-16 h-16 mx-auto text-slate-200" />
          </Box>
          <Typography variant="h5" fontWeight={700} gutterBottom>No products matching your filters</Typography>
          <Typography color="text.secondary" sx={{ mb: 4 }}>Try adjusting your search terms or filter criteria</Typography>
          <Button variant="outlined" onClick={handleResetFilters}>Clear All Filters</Button>
        </Box>
      )}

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

          <Stack spacing={3} sx={{ flexGrow: 1 }}>
            {/* Category */}
            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Category</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setProductGroupFilter('all');
                    setPage(1);
                  }}
                >
                  <MenuItem value="all">All Categories</MenuItem>
                  {categories.map(cat => (
                    <MenuItem key={cat.id} value={cat.slug}>{cat.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Product Group */}
            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Product Group</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={productGroupFilter}
                  onChange={(e) => {
                    setProductGroupFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <MenuItem value="all">All Groups</MenuItem>
                  {filteredProductGroups.map(pg => (
                    <MenuItem key={pg.id} value={pg.id.toString()}>{pg.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Price Range */}
            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Price Range</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5, display: 'block' }}>
                {formatCurrency(priceRange[0])} - {formatCurrency(priceRange[1])}
              </Typography>
              <Box sx={{ px: 1 }}>
                <Slider
                  value={priceRange}
                  onChange={(_, newValue) => setPriceRange(newValue as number[])}
                  valueLabelDisplay="auto"
                  min={0}
                  max={500000}
                  step={10000}
                />
              </Box>
              <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                <TextField
                  label="Min"
                  size="small"
                  type="number"
                  value={priceRange[0]}
                  onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                />
                <TextField
                  label="Max"
                  size="small"
                  type="number"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                />
              </Stack>
            </Box>

            {/* Availability */}
            <Box>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Availability</Typography>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                  />
                }
                label={<Typography variant="body2" fontWeight={500}>Only show in-stock items</Typography>}
              />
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

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2500}
        onClose={() => setSnackbar({ open: false, name: '' })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ open: false, name: '' })}
          severity="success"
          variant="filled"
          sx={{ borderRadius: 2 }}
        >
          <strong>{snackbar.name}</strong> added to cart
        </Alert>
      </Snackbar>
    </>
  );
}
