'use client';

import { Box, Grid, Typography, Card, Button, Stack, Breadcrumbs, Link as MuiLink } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import FormTextField from '@/components/ui/FormTextField';
import { storage } from '@/utils/storage';
import { RESELLERS_KEY } from '@/utils/seed';
import { Reseller, ResellerStatus } from '@/types/schema';
import { useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';

const schema = z.object({
  companyName: z.string().min(3, 'Company name min 3 characters'),
  code: z.string().min(3, 'Code min 3 characters'),
  ownerName: z.string().min(3, 'Owner name min 3 characters'),
  ownerEmail: z.string().email('Invalid email'),
  ownerPhone: z.string().min(10, 'Phone min 10 characters'),
});

type FormValues = z.infer<typeof schema>;

export default function AdminCreateResellerPage() {
  const router = useRouter();
  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { companyName: '', code: '', ownerName: '', ownerEmail: '', ownerPhone: '' },
  });

  const onSubmit = (data: FormValues) => {
    const resellers = storage.get<Reseller[]>(RESELLERS_KEY) || [];
    const now = new Date().toISOString();
    const newId = Math.max(0, ...resellers.map(r => r.id)) + 1;
    const newReseller: Reseller = {
      id: newId,
      ownerUserId: newId + 100,
      code: data.code,
      companyName: data.companyName,
      status: ResellerStatus.PENDING,
      isLeaderboardEligible: false,
      createdAt: now,
      updatedAt: now,
    };
    storage.set(RESELLERS_KEY, [...resellers, newReseller]);
    router.push('/admin/resellers');
  };

  return (
    <>
      <Box sx={{ mb: 3 }}><Breadcrumbs><MuiLink component={Link} href="/admin/resellers" underline="hover" color="inherit">Resellers</MuiLink><Typography color="text.primary">Create</Typography></Breadcrumbs></Box>
      <PageHeader title="Add Reseller" subtitle="Register a new reseller account" />

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ p: 3 }}>
            <FormProvider {...methods}>
              <form onSubmit={methods.handleSubmit(onSubmit)}>
                <Stack spacing={2.5}>
                  <Typography variant="subtitle2" fontWeight={700}>Company Information</Typography>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}><FormTextField name="companyName" label="Company Name" /></Grid>
                    <Grid size={{ xs: 12, md: 6 }}><FormTextField name="code" label="Reseller Code" placeholder="e.g. RS-008-XXX" /></Grid>
                  </Grid>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 1 }}>Owner Information</Typography>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}><FormTextField name="ownerName" label="Owner Name" /></Grid>
                    <Grid size={{ xs: 12, md: 6 }}><FormTextField name="ownerEmail" label="Owner Email" /></Grid>
                    <Grid size={{ xs: 12, md: 6 }}><FormTextField name="ownerPhone" label="Owner Phone" /></Grid>
                  </Grid>
                  <Stack direction="row" spacing={2} sx={{ pt: 2 }}>
                    <Button component={Link} href="/admin/resellers" variant="outlined">Cancel</Button>
                    <Button type="submit" variant="contained">Create Reseller</Button>
                  </Stack>
                </Stack>
              </form>
            </FormProvider>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
