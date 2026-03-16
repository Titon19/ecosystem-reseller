'use client';

import { Box, Grid, Typography, Card, Avatar, Button, Stack, Divider, Chip } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import FormTextField from '@/components/ui/FormTextField';
import { ShieldCheckIcon, UserIcon } from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { ADMIN_AUTH_KEY } from '@/utils/seed';
import { User } from '@/types/schema';
import { formatDate } from '@/utils/formatters';
import { useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';

const profileSchema = z.object({
  name: z.string().min(3, 'Name min 3 characters'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(10, 'Phone min 10 characters'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function AdminProfilePage() {
  const [auth, setAuth] = useState<{ user: User; token: string } | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const adminAuth = storage.get<{ user: User; token: string }>(ADMIN_AUTH_KEY);
    if (adminAuth) {
      setAuth(adminAuth);
    } else {
      // Fallback: seed admin data if not present
      const defaultAdmin: { user: User; token: string } = {
        user: {
          id: 100,
          name: 'Admin Foodstocks',
          email: 'admin@foodstocks.id',
          phone: '081200000000',
          accountType: 'INTERNAL' as User['accountType'],
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        token: 'mock-admin-jwt-token',
      };
      storage.set(ADMIN_AUTH_KEY, defaultAdmin);
      setAuth(defaultAdmin);
    }
  }, []);

  const user = auth?.user;

  const methods = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', email: '', phone: '' },
  });

  useEffect(() => {
    if (user) {
      methods.reset({ name: user.name, email: user.email, phone: user.phone || '' });
    }
  }, [user, methods]);

  const onSubmit = (data: ProfileFormValues) => {
    if (auth) {
      const updated = { ...auth, user: { ...auth.user, name: data.name, email: data.email, phone: data.phone } };
      storage.set(ADMIN_AUTH_KEY, updated);
      setAuth(updated);
    }
    setIsEditing(false);
  };

  const handleEditToggle = () => {
    if (isEditing) {
      methods.handleSubmit(onSubmit)();
    } else {
      setIsEditing(true);
    }
  };

  return (
    <>
      <PageHeader title="Admin Profile" subtitle="Your account information" />

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ p: 3, textAlign: 'center' }}>
            <Avatar sx={{ width: 96, height: 96, bgcolor: 'primary.main', fontSize: '2.5rem', mx: 'auto' }}>
              {user?.name?.charAt(0) || 'A'}
            </Avatar>
            <Typography variant="h6" fontWeight={700} sx={{ mt: 2 }}>{user?.name || '-'}</Typography>
            <Typography variant="body2" color="text.secondary">{user?.email || '-'}</Typography>
            {user?.phone && <Typography variant="caption" color="text.secondary">{user.phone}</Typography>}

            <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 1.5 }}>
              <Chip label="INTERNAL" size="small" color="primary" sx={{ fontWeight: 600, fontSize: '0.65rem' }} />
              {user?.isActive && <Chip label="Active" size="small" color="success" sx={{ fontWeight: 600, fontSize: '0.65rem' }} />}
            </Stack>

            <Divider sx={{ my: 2 }} />
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">Account Type</Typography>
                <Typography variant="caption" fontWeight={600}>{user?.accountType || 'INTERNAL'}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">Member Since</Typography>
                <Typography variant="caption" fontWeight={600}>{user?.createdAt ? formatDate(user.createdAt) : '-'}</Typography>
              </Box>
            </Stack>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            <Card sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <UserIcon className="w-5 h-5" style={{ color: '#64748b' }} />
                  <Typography variant="subtitle1" fontWeight={700}>Account Details</Typography>
                </Stack>
                <Button variant={isEditing ? 'contained' : 'outlined'} size="small" onClick={handleEditToggle}>
                  {isEditing ? 'Save Changes' : 'Edit'}
                </Button>
              </Box>

              <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onSubmit)}>
                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, md: 6 }}><FormTextField name="name" label="Full Name" disabled={!isEditing} /></Grid>
                    <Grid size={{ xs: 12, md: 6 }}><FormTextField name="email" label="Email Address" disabled={!isEditing} /></Grid>
                    <Grid size={{ xs: 12, md: 6 }}><FormTextField name="phone" label="Phone Number" disabled={!isEditing} /></Grid>
                  </Grid>
                </form>
              </FormProvider>
            </Card>

            <Card sx={{ p: 3 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box sx={{ p: 1.5, bgcolor: 'error.main' + '10', borderRadius: 2 }}>
                  <ShieldCheckIcon className="w-6 h-6" style={{ color: '#dc2626' }} />
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="subtitle2" fontWeight={700}>Security</Typography>
                  <Typography variant="caption" color="text.secondary">Update your password</Typography>
                </Box>
                <Button variant="outlined" color="error" size="small" component={Link} href="/admin/profile/change-password">Change Password</Button>
              </Stack>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
