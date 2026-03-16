'use client';

import { Box, Grid, Typography, Card, Button, Stack, Breadcrumbs, Link as MuiLink } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import FormTextField from '@/components/ui/FormTextField';
import { storage } from '@/utils/storage';
import { TIERS_KEY } from '@/utils/seed';
import { ResellerTier } from '@/types/schema';
import { useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  tierCode: z.string().min(1, 'Tier code is required'),
  level: z.string().min(1, 'Level is required'),
  minMonthlyNetRevenue: z.string().optional(),
  minMonthlyCompletedOrders: z.string().optional(),
  evaluationWindowMonths: z.string().min(1, 'Required'),
  benefitNote: z.string().optional(),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function AdminCreateTierPage() {
  const router = useRouter();
  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', tierCode: '', level: '', minMonthlyNetRevenue: '', minMonthlyCompletedOrders: '', evaluationWindowMonths: '1', benefitNote: '', description: '' },
  });

  const onSubmit = (data: FormValues) => {
    const tiers = storage.get<ResellerTier[]>(TIERS_KEY) || [];
    const now = new Date().toISOString();
    const newTier: ResellerTier = {
      id: Math.max(0, ...tiers.map(t => t.id)) + 1,
      name: data.name,
      tierCode: data.tierCode,
      level: parseInt(data.level),
      description: data.description || undefined,
      isActive: true,
      minMonthlyNetRevenue: data.minMonthlyNetRevenue ? Number(data.minMonthlyNetRevenue) : undefined,
      minMonthlyCompletedOrders: data.minMonthlyCompletedOrders ? Number(data.minMonthlyCompletedOrders) : undefined,
      evaluationWindowMonths: parseInt(data.evaluationWindowMonths) || 1,
      benefitNote: data.benefitNote || undefined,
      createdAt: now,
      updatedAt: now,
    };
    storage.set(TIERS_KEY, [...tiers, newTier]);
    router.push('/admin/tiers');
  };

  return (
    <>
      <Box sx={{ mb: 3 }}><Breadcrumbs><MuiLink component={Link} href="/admin/tiers" underline="hover" color="inherit">Tiers</MuiLink><Typography color="text.primary">Create</Typography></Breadcrumbs></Box>
      <PageHeader title="Create Tier" subtitle="Add a new reseller pricing tier" />

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ p: 3 }}>
            <FormProvider {...methods}>
              <form onSubmit={methods.handleSubmit(onSubmit)}>
                <Stack spacing={2.5}>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}><FormTextField name="name" label="Tier Name" placeholder="e.g. Platinum" /></Grid>
                    <Grid size={{ xs: 12, md: 3 }}><FormTextField name="tierCode" label="Tier Code" placeholder="e.g. PLATINUM" /></Grid>
                    <Grid size={{ xs: 12, md: 3 }}><FormTextField name="level" label="Level" type="number" /></Grid>
                  </Grid>
                  <FormTextField name="description" label="Description" multiline rows={2} />
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 4 }}><FormTextField name="minMonthlyNetRevenue" label="Min Monthly Net Revenue" type="number" helperText="Leave empty for no minimum" /></Grid>
                    <Grid size={{ xs: 12, md: 4 }}><FormTextField name="minMonthlyCompletedOrders" label="Min Monthly Orders" type="number" helperText="Leave empty for no minimum" /></Grid>
                    <Grid size={{ xs: 12, md: 4 }}><FormTextField name="evaluationWindowMonths" label="Evaluation Window (months)" type="number" /></Grid>
                  </Grid>
                  <FormTextField name="benefitNote" label="Benefit Note" multiline rows={2} placeholder="Describe the benefits for this tier" />
                  <Stack direction="row" spacing={2} sx={{ pt: 1 }}>
                    <Button component={Link} href="/admin/tiers" variant="outlined">Cancel</Button>
                    <Button type="submit" variant="contained">Create Tier</Button>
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
