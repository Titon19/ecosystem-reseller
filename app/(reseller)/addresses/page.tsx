'use client';

import {
  Box,
  Grid,
  Typography,
  Card,
  Button,
  Stack,
  Chip,
  IconButton,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Alert
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import FormTextField from '@/components/ui/FormTextField';
import {
  MapPinIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { ADDRESSES_KEY } from '@/utils/seed';
import { Address } from '@/types/schema';
import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const addressSchema = z.object({
  label: z.string().min(1, 'Label alamat wajib diisi'),
  recipient: z.string().min(3, 'Nama penerima minimal 3 karakter'),
  phone: z.string().min(10, 'Nomor telepon minimal 10 karakter'),
  addressLine: z.string().min(10, 'Alamat lengkap minimal 10 karakter'),
  city: z.string().min(2, 'Kota wajib diisi'),
  province: z.string().min(2, 'Provinsi wajib diisi'),
  postalCode: z.string().min(5, 'Kode pos minimal 5 karakter').max(5, 'Kode pos maksimal 5 karakter'),
  notes: z.string().optional(),
});

type AddressFormValues = z.infer<typeof addressSchema>;

const PROVINCES = [
  'Banten', 'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur',
  'DI Yogyakarta', 'Bali', 'Sumatera Utara', 'Sumatera Barat', 'Sumatera Selatan',
  'Lampung', 'Riau', 'Kepulauan Riau', 'Jambi', 'Bengkulu',
  'Kalimantan Barat', 'Kalimantan Tengah', 'Kalimantan Selatan', 'Kalimantan Timur',
  'Sulawesi Utara', 'Sulawesi Tengah', 'Sulawesi Selatan', 'Sulawesi Tenggara',
  'Papua', 'Papua Barat', 'Maluku', 'Maluku Utara', 'NTB', 'NTT',
  'Aceh', 'Bangka Belitung', 'Gorontalo', 'Kalimantan Utara', 'Sulawesi Barat',
];

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(storage.get(ADDRESSES_KEY) || []);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const methods = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: '',
      recipient: '',
      phone: '',
      addressLine: '',
      city: '',
      province: '',
      postalCode: '',
      notes: '',
    },
  });

  const handleOpenCreate = () => {
    setEditingAddress(null);
    methods.reset({
      label: '',
      recipient: '',
      phone: '',
      addressLine: '',
      city: '',
      province: '',
      postalCode: '',
      notes: '',
    });
    setDialogOpen(true);
  };

  const handleOpenEdit = (address: Address) => {
    setEditingAddress(address);
    methods.reset({
      label: address.label,
      recipient: address.recipient,
      phone: address.phone,
      addressLine: address.addressLine,
      city: address.city,
      province: address.province,
      postalCode: address.postalCode,
      notes: address.notes || '',
    });
    setDialogOpen(true);
  };

  const handleClose = () => {
    setDialogOpen(false);
    setEditingAddress(null);
  };

  const onSubmit = (data: AddressFormValues) => {
    const now = new Date().toISOString();

    if (editingAddress) {
      // Update existing
      const updated = addresses.map(a =>
        a.id === editingAddress.id
          ? { ...a, ...data, updatedAt: now }
          : a
      );
      setAddresses(updated);
      storage.set(ADDRESSES_KEY, updated);
    } else {
      // Create new
      const newAddress: Address = {
        id: Date.now(),
        userId: 1,
        label: data.label,
        isDefault: addresses.length === 0,
        recipient: data.recipient,
        phone: data.phone,
        addressLine: data.addressLine,
        city: data.city,
        province: data.province,
        postalCode: data.postalCode,
        notes: data.notes,
        createdAt: now,
        updatedAt: now,
      };
      const updated = [...addresses, newAddress];
      setAddresses(updated);
      storage.set(ADDRESSES_KEY, updated);
    }

    handleClose();
  };

  const handleDelete = (id: number) => {
    const updated = addresses.filter(a => a.id !== id);
    // If deleted address was default, make first remaining one default
    if (updated.length > 0 && !updated.some(a => a.isDefault)) {
      updated[0].isDefault = true;
    }
    setAddresses(updated);
    storage.set(ADDRESSES_KEY, updated);
    setDeleteConfirmId(null);
  };

  const handleSetDefault = (id: number) => {
    const updated = addresses.map(a => ({
      ...a,
      isDefault: a.id === id,
      updatedAt: a.id === id ? new Date().toISOString() : a.updatedAt,
    }));
    setAddresses(updated);
    storage.set(ADDRESSES_KEY, updated);
  };

  return (
    <>
      <PageHeader
        title="Shipping Addresses"
        subtitle="Manage your delivery destinations for faster checkout"
        action={
          <Button
            variant="contained"
            startIcon={<PlusIcon className="w-4 h-4" />}
            onClick={handleOpenCreate}
          >
            Add New Address
          </Button>
        }
      />

      <Grid container spacing={3}>
        {addresses.map((address) => (
          <Grid size={{ xs: 12, md: 6 }} key={address.id}>
            <Card
              sx={{
                p: 3,
                position: 'relative',
                border: address.isDefault ? '2px solid' : '1px solid',
                borderColor: address.isDefault ? 'primary.main' : 'divider',
                bgcolor: address.isDefault ? 'primary.main' + '05' : 'background.paper'
              }}
            >
              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="subtitle1" fontWeight={700}>{address.label}</Typography>
                    {address.isDefault && (
                      <Chip label="Default" color="primary" size="small" sx={{ fontWeight: 600, height: 20, fontSize: '0.65rem' }} />
                    )}
                  </Stack>
                  <Stack direction="row" spacing={0.5}>
                    <IconButton size="small" onClick={() => handleOpenEdit(address)}>
                      <PencilIcon className="w-4 h-4" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => setDeleteConfirmId(address.id)}>
                      <TrashIcon className="w-4 h-4" />
                    </IconButton>
                  </Stack>
                </Box>

                <Box>
                  <Typography variant="body2" fontWeight={600}>{address.recipient}</Typography>
                  <Typography variant="body2" color="text.secondary">{address.phone}</Typography>
                </Box>

                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                  {address.addressLine}<br />
                  {address.city}, {address.province}, {address.postalCode}
                </Typography>

                {!address.isDefault && (
                  <>
                    <Divider sx={{ my: 1 }} />
                    <Button
                      variant="text"
                      size="small"
                      fullWidth
                      sx={{ justifyContent: 'flex-start', px: 0 }}
                      onClick={() => handleSetDefault(address.id)}
                    >
                      Set as Default
                    </Button>
                  </>
                )}
              </Stack>
            </Card>
          </Grid>
        ))}

        {addresses.length === 0 && (
          <Grid size={{ xs: 12 }}>
            <Card sx={{ p: 10, textAlign: 'center', bgcolor: 'background.default', border: '2px dashed', borderColor: 'divider' }}>
              <MapPinIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <Typography color="text.secondary">No addresses saved yet.</Typography>
              <Button variant="contained" sx={{ mt: 3 }} onClick={handleOpenCreate}>
                Add Your First Address
              </Button>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Create / Edit Address Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Typography variant="h6" fontWeight={700} component="span">
            {editingAddress ? 'Edit Address' : 'Add New Address'}
          </Typography>
          <IconButton onClick={handleClose} size="small">
            <XMarkIcon className="w-5 h-5" />
          </IconButton>
        </DialogTitle>

        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)}>
            <DialogContent dividers>
              <Stack spacing={2.5}>
                <FormTextField
                  name="label"
                  label="Label Alamat"
                  placeholder="e.g. Rumah, Kantor, Gudang"
                />

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormTextField
                      name="recipient"
                      label="Nama Penerima"
                      placeholder="Nama lengkap penerima"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormTextField
                      name="phone"
                      label="Nomor Telepon"
                      placeholder="08xxxxxxxxxx"
                    />
                  </Grid>
                </Grid>

                <FormTextField
                  name="addressLine"
                  label="Alamat Lengkap"
                  multiline
                  rows={3}
                  placeholder="Jl. Nama Jalan No. XX, RT/RW, Kelurahan, Kecamatan"
                />

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormTextField
                      name="city"
                      label="Kota / Kabupaten"
                      placeholder="e.g. Jakarta Selatan"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormTextField
                      name="province"
                      label="Provinsi"
                      select
                    >
                      {PROVINCES.map((p) => (
                        <MenuItem key={p} value={p}>{p}</MenuItem>
                      ))}
                    </FormTextField>
                  </Grid>
                </Grid>

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormTextField
                      name="postalCode"
                      label="Kode Pos"
                      placeholder="e.g. 12345"
                    />
                  </Grid>
                </Grid>

                <FormTextField
                  name="notes"
                  label="Catatan (opsional)"
                  placeholder="e.g. Dekat minimarket, warna pagar biru"
                />
              </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button variant="outlined" onClick={handleClose}>
                Batal
              </Button>
              <Button type="submit" variant="contained">
                {editingAddress ? 'Simpan Perubahan' : 'Tambah Alamat'}
              </Button>
            </DialogActions>
          </form>
        </FormProvider>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmId !== null}
        onClose={() => setDeleteConfirmId(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={700} component="span">Hapus Alamat</Typography>
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 1 }}>
            Alamat yang dihapus tidak dapat dikembalikan.
          </Alert>
          <Typography variant="body2" color="text.secondary">
            Apakah Anda yakin ingin menghapus alamat ini?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant="outlined" onClick={() => setDeleteConfirmId(null)}>
            Batal
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
          >
            Hapus
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
