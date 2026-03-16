'use client';

import {
  Box,
  Grid,
  Typography,
  Card,
  Button,
  Stack,
  Alert,
  Breadcrumbs,
  Link as MuiLink,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import FormTextField from '@/components/ui/FormTextField';
import { ShieldCheckIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your new password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: 'New password must be different from current password',
  path: ['newPassword'],
});

type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export default function ChangePasswordPage() {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const methods = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = (data: ChangePasswordFormValues) => {
    setError(null);

    // Mock: check current password
    if (data.currentPassword !== 'password123') {
      setError('Current password is incorrect. (Hint: password123)');
      return;
    }

    // Mock success
    setSuccess(true);
    methods.reset();
  };

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Breadcrumbs>
          <MuiLink component={Link} href="/profile" underline="hover" color="inherit">Profile</MuiLink>
          <Typography color="text.primary">Change Password</Typography>
        </Breadcrumbs>
      </Box>

      <PageHeader
        title="Change Password"
        subtitle="Update your account password"
      />

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ p: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
              <ShieldCheckIcon className="w-5 h-5" style={{ color: '#dc2626' }} />
              <Typography variant="subtitle1" fontWeight={700}>Update Password</Typography>
            </Stack>

            {success && (
              <Alert
                severity="success"
                icon={<CheckCircleIcon className="w-5 h-5" />}
                sx={{ mb: 3, borderRadius: 2 }}
                onClose={() => setSuccess(false)}
              >
                Password changed successfully.
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError(null)}>
                {error}
              </Alert>
            )}

            <FormProvider {...methods}>
              <form onSubmit={methods.handleSubmit(onSubmit)}>
                <Stack spacing={2.5}>
                  <FormTextField
                    name="currentPassword"
                    label="Current Password"
                    type="password"
                    placeholder="Enter your current password"
                  />
                  <FormTextField
                    name="newPassword"
                    label="New Password"
                    type="password"
                    placeholder="Enter new password (min 6 characters)"
                  />
                  <FormTextField
                    name="confirmPassword"
                    label="Confirm New Password"
                    type="password"
                    placeholder="Re-enter new password"
                  />

                  <Stack direction="row" spacing={2} sx={{ pt: 1 }}>
                    <Button
                      component={Link}
                      href="/profile"
                      variant="outlined"
                    >
                      Cancel
                    </Button>
                    <Button type="submit" variant="contained">
                      Update Password
                    </Button>
                  </Stack>
                </Stack>
              </form>
            </FormProvider>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>Password Requirements</Typography>
            <Stack spacing={1} sx={{ mt: 1 }}>
              <Typography variant="body2" color="text.secondary">
                &bull; Minimum 6 characters
              </Typography>
              <Typography variant="body2" color="text.secondary">
                &bull; Must be different from your current password
              </Typography>
              <Typography variant="body2" color="text.secondary">
                &bull; Avoid using personal information
              </Typography>
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
