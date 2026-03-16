'use client';

import {
  Alert,
  Button,
  Card,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  NoSsr,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { CATALOG_KEY } from '@/utils/seed';
import { storage } from '@/utils/storage';
import { Category, ProductGroup, Product } from '@/types/schema';
import { MagnifyingGlassIcon, PencilIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useMemo, useState } from 'react';

interface CatalogState {
  categories: Category[];
  productGroups: ProductGroup[];
  products: Product[];
}

interface CategoryFormState {
  id?: number;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
}

const emptyForm: CategoryFormState = {
  name: '',
  slug: '',
  description: '',
  isActive: true,
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function AdminCategoriesPage() {
  const [catalog, setCatalog] = useState<CatalogState>(() => storage.get<CatalogState>(CATALOG_KEY) || { categories: [], productGroups: [], products: [] });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<CategoryFormState>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'info' }>({ open: false, message: '', severity: 'success' });

  const filteredCategories = useMemo(() => {
    const keyword = search.toLowerCase();
    return catalog.categories.filter((category) => {
      return (
        category.name.toLowerCase().includes(keyword) ||
        category.slug.toLowerCase().includes(keyword) ||
        (category.description || '').toLowerCase().includes(keyword)
      );
    });
  }, [catalog.categories, search]);

  const pagedCategories = filteredCategories.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const groupCountByCategory = useMemo(() => {
    return catalog.productGroups.reduce<Record<number, number>>((acc, group) => {
      acc[group.categoryId] = (acc[group.categoryId] || 0) + 1;
      return acc;
    }, {});
  }, [catalog.productGroups]);

  const productCountByCategory = useMemo(() => {
    return catalog.products.reduce<Record<number, number>>((acc, product) => {
      const group = catalog.productGroups.find((item) => item.id === product.productGroupId);
      if (!group) return acc;
      acc[group.categoryId] = (acc[group.categoryId] || 0) + 1;
      return acc;
    }, {});
  }, [catalog.productGroups, catalog.products]);

  const persistCatalog = (nextCatalog: CatalogState) => {
    storage.set(CATALOG_KEY, nextCatalog);
    setCatalog(nextCatalog);
  };

  const openCreateDialog = () => {
    setForm(emptyForm);
    setSlugTouched(false);
    setError('');
    setDialogOpen(true);
  };

  const openEditDialog = (category: Category) => {
    setForm({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      isActive: category.isActive,
    });
    setSlugTouched(true);
    setError('');
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setForm(emptyForm);
    setSlugTouched(false);
    setError('');
  };

  const handleSubmit = () => {
    const trimmedName = form.name.trim();
    const trimmedSlug = slugify(form.slug);
    const trimmedDescription = form.description.trim();

    if (!trimmedName) {
      setError('Category name is required.');
      return;
    }

    if (!trimmedSlug) {
      setError('Slug is required.');
      return;
    }

    const duplicate = catalog.categories.find((category) => category.slug === trimmedSlug && category.id !== form.id);
    if (duplicate) {
      setError('Slug already exists. Please use a different slug.');
      return;
    }

    const now = new Date().toISOString();

    if (form.id) {
      const updatedCategories = catalog.categories.map((category) =>
        category.id === form.id
          ? {
              ...category,
              name: trimmedName,
              slug: trimmedSlug,
              description: trimmedDescription || undefined,
              isActive: form.isActive,
              updatedAt: now,
            }
          : category
      );

      persistCatalog({ ...catalog, categories: updatedCategories });
      setSnackbar({ open: true, message: 'Category updated successfully.', severity: 'success' });
    } else {
      const nextId = catalog.categories.reduce((maxId, category) => Math.max(maxId, category.id), 0) + 1;
      const newCategory: Category = {
        id: nextId,
        name: trimmedName,
        slug: trimmedSlug,
        description: trimmedDescription || undefined,
        isActive: form.isActive,
        createdAt: now,
        updatedAt: now,
      };

      persistCatalog({ ...catalog, categories: [newCategory, ...catalog.categories] });
      setSnackbar({ open: true, message: 'Category created successfully.', severity: 'success' });
    }

    handleCloseDialog();
  };

  const handleToggleActive = (categoryId: number) => {
    const nextCatalog = {
      ...catalog,
      categories: catalog.categories.map((category) =>
        category.id === categoryId
          ? { ...category, isActive: !category.isActive, updatedAt: new Date().toISOString() }
          : category
      ),
    };

    persistCatalog(nextCatalog);
    setSnackbar({ open: true, message: 'Category status updated.', severity: 'info' });
  };

  return (
    <NoSsr>
      <>
        <PageHeader
          title="Category Management"
          subtitle="Manage product categories used by catalog and product groups"
          action={
            <Button variant="contained" startIcon={<PlusIcon className="w-4 h-4" />} onClick={openCreateDialog}>
              Create Category
            </Button>
          }
        />

        <Card sx={{ p: 2, mb: 4 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 7 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search category name, slug, or description..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(0);
                }}
                InputProps={{
                  startAdornment: <MagnifyingGlassIcon className="w-5 h-5 text-slate-400 mr-2" />,
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Stack direction="row" spacing={2}>
                <Card variant="outlined" sx={{ p: 2, flex: 1 }}>
                  <Typography variant="caption" color="text.secondary">Total Categories</Typography>
                  <Typography variant="h6" fontWeight={700}>{catalog.categories.length}</Typography>
                </Card>
                <Card variant="outlined" sx={{ p: 2, flex: 1 }}>
                  <Typography variant="caption" color="text.secondary">Active Categories</Typography>
                  <Typography variant="h6" fontWeight={700}>{catalog.categories.filter((category) => category.isActive).length}</Typography>
                </Card>
              </Stack>
            </Grid>
          </Grid>
        </Card>

        <Card sx={{ p: 0 }}>
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: 'background.default' }}>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Slug</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell align="center">Groups</TableCell>
                  <TableCell align="center">Products</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pagedCategories.map((category) => (
                  <TableRow key={category.id} hover sx={{ opacity: category.isActive ? 1 : 0.65 }}>
                    <TableCell sx={{ fontWeight: 700 }}>{category.name}</TableCell>
                    <TableCell>
                      <Chip label={category.slug} size="small" variant="outlined" sx={{ fontSize: '0.7rem' }} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {category.description || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">{groupCountByCategory[category.id] || 0}</TableCell>
                    <TableCell align="center">{productCountByCategory[category.id] || 0}</TableCell>
                    <TableCell>
                      <Chip
                        label={category.isActive ? 'Active' : 'Inactive'}
                        size="small"
                        color={category.isActive ? 'success' : 'default'}
                        sx={{ fontSize: '0.7rem', fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <IconButton size="small" color="primary" onClick={() => openEditDialog(category)}>
                          <PencilIcon className="w-4 h-4" />
                        </IconButton>
                        <Button size="small" variant="outlined" color={category.isActive ? 'error' : 'success'} onClick={() => handleToggleActive(category.id)}>
                          {category.isActive ? 'Deactivate' : 'Restore'}
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
                {pagedCategories.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                      <Typography color="text.secondary">No categories found.</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredCategories.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, nextPage) => setPage(nextPage)}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
          />
        </Card>

        <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="sm">
          <DialogTitle>{form.id ? 'Edit Category' : 'Create Category'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                label="Category Name"
                fullWidth
                value={form.name}
                onChange={(event) => {
                  const name = event.target.value;
                  setForm((current) => ({
                    ...current,
                    name,
                    slug: slugTouched ? current.slug : slugify(name),
                  }));
                }}
              />
              <TextField
                label="Slug"
                fullWidth
                value={form.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  setForm((current) => ({ ...current, slug: slugify(event.target.value) }));
                }}
                helperText="Used as unique identifier in catalog URLs and filters."
              />
              <TextField
                label="Description"
                fullWidth
                multiline
                minRows={3}
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={form.isActive}
                    onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
                  />
                }
                label="Active category"
              />
              {error && <Alert severity="error">{error}</Alert>}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit}>
              {form.id ? 'Save Changes' : 'Create Category'}
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            severity={snackbar.severity}
            variant="filled"
            sx={{ borderRadius: 2 }}
            onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </>
    </NoSsr>
  );
}

