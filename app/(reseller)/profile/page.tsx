'use client';

import {
  Box,
  Grid,
  Typography,
  Card,
  Avatar,
  Button,
  Stack,
  Divider,
  Chip,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import FormTextField from '@/components/ui/FormTextField';
import {
  ShieldCheckIcon,
  BuildingStorefrontIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { AUTH_KEY, RESELLER_KEY, TIERS_KEY } from '@/utils/seed';
import { User, Reseller, ResellerTier } from '@/types/schema';
import { formatDate } from '@/utils/formatters';
import { getStatusLabel } from '@/utils/constants';
import { useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';

interface AuthData {
  user: User;
  token: string;
}

const profileSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone must be at least 10 characters'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const TIER_COLORS: Record<string, string> = {
  Bronze: '#cd7f32',
  Silver: '#a0a0a0',
  Gold: '#ffd700',
};

export default function ProfilePage() {
  const [auth, setAuth] = useState<AuthData | null>(null);
  const [reseller, setReseller] = useState<Reseller | null>(null);
  const [tiers, setTiers] = useState<ResellerTier[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setAuth(storage.get<AuthData>(AUTH_KEY) || null);
    setReseller(storage.get<Reseller>(RESELLER_KEY) || null);
    setTiers(storage.get<ResellerTier[]>(TIERS_KEY) || []);
  }, []);

  const user = auth?.user;
  const currentTier = tiers.find(t => t.id === reseller?.currentTierId);

  const methods = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    },
  });

  // Reset form when data loads
  useEffect(() => {
    if (user) {
      methods.reset({
        name: user.name,
        email: user.email,
        phone: user.phone || '',
      });
    }
  }, [user, methods]);

  const onSubmit = (data: ProfileFormValues) => {
    if (auth) {
      const updated = {
        ...auth,
        user: { ...auth.user, name: data.name, email: data.email, phone: data.phone },
      };
      storage.set(AUTH_KEY, updated);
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
      <PageHeader
        title="My Profile"
        subtitle="Your account information and reseller details"
      />

      <Grid container spacing={4}>
        {/* Profile Card */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            {/* User Info */}
            <Card sx={{ p: 3, textAlign: 'center' }}>
              <Avatar
                sx={{
                  width: 96,
                  height: 96,
                  bgcolor: 'primary.main',
                  fontSize: '2.5rem',
                  mx: 'auto',
                }}
              >
                {user?.name?.charAt(0) || 'U'}
              </Avatar>

              <Typography variant="h6" fontWeight={700} sx={{ mt: 2 }}>
                {user?.name || '-'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {user?.email || '-'}
              </Typography>
              {user?.phone && (
                <Typography variant="caption" color="text.secondary">
                  {user.phone}
                </Typography>
              )}

              <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 1.5 }}>
                <Chip
                  label={user?.accountType || 'RESELLER'}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ fontWeight: 600, fontSize: '0.65rem' }}
                />
                {user?.isActive && (
                  <Chip label="Active" size="small" color="success" sx={{ fontWeight: 600, fontSize: '0.65rem' }} />
                )}
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Stack spacing={1}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="caption" color="text.secondary">Member Since</Typography>
                  <Typography variant="caption" fontWeight={600}>
                    {user?.createdAt ? formatDate(user.createdAt) : '-'}
                  </Typography>
                </Box>
              </Stack>
            </Card>

            {/* Reseller Info */}
            {reseller && (
              <Card sx={{ p: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                  <BuildingStorefrontIcon className="w-5 h-5" style={{ color: '#64748b' }} />
                  <Typography variant="subtitle2" fontWeight={700}>Reseller Account</Typography>
                </Stack>
                <Divider sx={{ mb: 2 }} />
                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Company</Typography>
                    <Typography variant="caption" fontWeight={700}>{reseller.companyName}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Reseller Code</Typography>
                    <Typography variant="caption" fontWeight={600}>{reseller.code}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Status</Typography>
                    <Chip
                      label={getStatusLabel(reseller.status)}
                      size="small"
                      color={reseller.status === 'APPROVED' ? 'success' : reseller.status === 'PENDING' ? 'warning' : 'error'}
                      sx={{ fontSize: '0.6rem', height: 20, fontWeight: 600 }}
                    />
                  </Box>
                  {currentTier && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="caption" color="text.secondary">Current Tier</Typography>
                      <Chip
                        label={currentTier.name}
                        size="small"
                        sx={{
                          bgcolor: TIER_COLORS[currentTier.name] || '#ccc',
                          color: '#1e293b',
                          fontWeight: 700,
                          fontSize: '0.6rem',
                          height: 20,
                        }}
                      />
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Leaderboard</Typography>
                    <Typography variant="caption" fontWeight={600}>
                      {reseller.isLeaderboardEligible ? 'Eligible' : 'Not Eligible'}
                    </Typography>
                  </Box>
                  {reseller.approvedAt && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="caption" color="text.secondary">Approved</Typography>
                      <Typography variant="caption" fontWeight={600}>{formatDate(reseller.approvedAt)}</Typography>
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Registered</Typography>
                    <Typography variant="caption" fontWeight={600}>{formatDate(reseller.createdAt)}</Typography>
                  </Box>
                </Stack>
              </Card>
            )}
          </Stack>
        </Grid>

        {/* Edit Form */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            {/* Account Details */}
            <Card sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <UserIcon className="w-5 h-5" style={{ color: '#64748b' }} />
                  <Typography variant="subtitle1" fontWeight={700}>Account Details</Typography>
                </Stack>
                <Button
                  variant={isEditing ? 'contained' : 'outlined'}
                  size="small"
                  onClick={handleEditToggle}
                >
                  {isEditing ? 'Save Changes' : 'Edit'}
                </Button>
              </Box>

              <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onSubmit)}>
                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <FormTextField name="name" label="Full Name" disabled={!isEditing} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <FormTextField name="email" label="Email Address" disabled={!isEditing} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <FormTextField name="phone" label="Phone Number" disabled={!isEditing} />
                    </Grid>
                  </Grid>
                </form>
              </FormProvider>
            </Card>

            {/* Reseller Details (read-only) */}
            {reseller && (
              <Card sx={{ p: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
                  <BuildingStorefrontIcon className="w-5 h-5" style={{ color: '#64748b' }} />
                  <Typography variant="subtitle1" fontWeight={700}>Reseller Information</Typography>
                </Stack>

                <Grid container spacing={2.5}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Company Name</Typography>
                      <Typography variant="body2" fontWeight={600}>{reseller.companyName}</Typography>
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Reseller Code</Typography>
                      <Typography variant="body2" fontWeight={600}>{reseller.code}</Typography>
                    </Box>
                  </Grid>
                  {currentTier && (
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Current Tier</Typography>
                        <Typography variant="body2" fontWeight={600}>
                          {currentTier.name} (Level {currentTier.level})
                        </Typography>
                      </Box>
                    </Grid>
                  )}
                  {reseller.currentTierAssignedAt && (
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Tier Since</Typography>
                        <Typography variant="body2" fontWeight={600}>{formatDate(reseller.currentTierAssignedAt)}</Typography>
                      </Box>
                    </Grid>
                  )}
                  {reseller.notes && (
                    <Grid size={{ xs: 12 }}>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Notes</Typography>
                        <Typography variant="body2" color="text.secondary">{reseller.notes}</Typography>
                      </Box>
                    </Grid>
                  )}
                </Grid>
              </Card>
            )}

            {/* Security */}
            <Card sx={{ p: 3 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box sx={{ p: 1.5, bgcolor: 'error.main' + '10', borderRadius: 2 }}>
                  <ShieldCheckIcon className="w-6 h-6" style={{ color: '#dc2626' }} />
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="subtitle2" fontWeight={700}>Security</Typography>
                  <Typography variant="caption" color="text.secondary">Update your password</Typography>
                </Box>
                <Button variant="outlined" color="error" size="small" component={Link} href="/profile/change-password">Change Password</Button>
              </Stack>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
