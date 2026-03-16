'use client';

import { Box, Grid, Typography, Card, Button, Stack, Alert, Breadcrumbs, Link as MuiLink } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import FormTextField from '@/components/ui/FormTextField';
import { ShieldCheckIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';

const schema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(6, 'Min 6 characters'),
  confirmPassword: z.string().min(1, 'Required'),
}).refine(d => d.newPassword === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

type FormValues = z.infer<typeof schema>;

export default function AdminChangePasswordPage() {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const methods = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' } });

  const onSubmit = (data: FormValues) => {
    setError(null);
    if (data.currentPassword !== 'admin123') { setError('Incorrect current password. (Hint: admin123)'); return; }
    setSuccess(true);
    methods.reset();
  };

  return (
    <>
      <Box sx={{ mb: 3 }}><Breadcrumbs><MuiLink component={Link} href="/admin/profile" underline="hover" color="inherit">Profile</MuiLink><Typography color="text.primary">Change Password</Typography></Breadcrumbs></Box>
      <PageHeader title="Change Password" subtitle="Update your admin password" />
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ p: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}><ShieldCheckIcon className="w-5 h-5" style={{ color: '#dc2626' }} /><Typography variant="subtitle1" fontWeight={700}>Update Password</Typography></Stack>
            {success && <Alert severity="success" icon={<CheckCircleIcon className="w-5 h-5" />} sx={{ mb: 3, borderRadius: 2 }} onClose={() => setSuccess(false)}>Password changed successfully.</Alert>}
            {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError(null)}>{error}</Alert>}
            <FormProvider {...methods}>
              <form onSubmit={methods.handleSubmit(onSubmit)}>
                <Stack spacing={2.5}>
                  <FormTextField name="currentPassword" label="Current Password" type="password" />
                  <FormTextField name="newPassword" label="New Password" type="password" />
                  <FormTextField name="confirmPassword" label="Confirm New Password" type="password" />
                  <Stack direction="row" spacing={2} sx={{ pt: 1 }}><Button component={Link} href="/admin/profile" variant="outlined">Cancel</Button><Button type="submit" variant="contained">Update Password</Button></Stack>
                </Stack>
              </form>
            </FormProvider>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
