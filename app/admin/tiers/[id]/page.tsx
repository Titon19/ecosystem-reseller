'use client';

import { useParams } from 'next/navigation';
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
import { useState, useEffect } from 'react';
import Link from 'next/link';

const schema = z.object({
  name: z.string().min(1, 'Required'),
  tierCode: z.string().min(1, 'Required'),
  level: z.string().min(1, 'Required'),
  minMonthlyNetRevenue: z.string().optional(),
  minMonthlyCompletedOrders: z.string().optional(),
  evaluationWindowMonths: z.string().min(1, 'Required'),
  benefitNote: z.string().optional(),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function AdminEditTierPage() {
  const params = useParams();
  const router = useRouter();
  const [tiers, setTiers] = useState<ResellerTier[]>([]);

  useEffect(() => { setTiers(storage.get<ResellerTier[]>(TIERS_KEY) || []); }, []);

  const tier = tiers.find(t => t.id === Number(params.id));

  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', tierCode: '', level: '', minMonthlyNetRevenue: '', minMonthlyCompletedOrders: '', evaluationWindowMonths: '1', benefitNote: '', description: '' },
  });

  useEffect(() => {
    if (tier) {
      methods.reset({
        name: tier.name,
        tierCode: tier.tierCode,
        level: tier.level.toString(),
        minMonthlyNetRevenue: tier.minMonthlyNetRevenue ? tier.minMonthlyNetRevenue.toString() : '',
        minMonthlyCompletedOrders: tier.minMonthlyCompletedOrders ? tier.minMonthlyCompletedOrders.toString() : '',
        evaluationWindowMonths: tier.evaluationWindowMonths.toString(),
        benefitNote: tier.benefitNote || '',
        description: tier.description || '',
      });
    }
  }, [tier, methods]);

  if (!tier) return <Box sx={{ py: 10, textAlign: 'center' }}><Typography variant="h5">Tier not found</Typography><Button component={Link} href="/admin/tiers" sx={{ mt: 2 }}>Back</Button></Box>;

  const onSubmit = (data: FormValues) => {
    const updated = tiers.map(t => t.id === tier.id ? {
      ...t,
      name: data.name,
      tierCode: data.tierCode,
      level: parseInt(data.level),
      description: data.description || undefined,
      minMonthlyNetRevenue: data.minMonthlyNetRevenue ? Number(data.minMonthlyNetRevenue) : undefined,
      minMonthlyCompletedOrders: data.minMonthlyCompletedOrders ? Number(data.minMonthlyCompletedOrders) : undefined,
      evaluationWindowMonths: parseInt(data.evaluationWindowMonths) || 1,
      benefitNote: data.benefitNote || undefined,
      updatedAt: new Date().toISOString(),
    } : t);
    storage.set(TIERS_KEY, updated);
    router.push('/admin/tiers');
  };

  return (
    <>
      <Box sx={{ mb: 3 }}><Breadcrumbs><MuiLink component={Link} href="/admin/tiers" underline="hover" color="inherit">Tiers</MuiLink><Typography color="text.primary">Edit {tier.name}</Typography></Breadcrumbs></Box>
      <PageHeader title={`Edit Tier: ${tier.name}`} subtitle={`Level ${tier.level} — ${tier.tierCode}`} />

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ p: 3 }}>
            <FormProvider {...methods}>
              <form onSubmit={methods.handleSubmit(onSubmit)}>
                <Stack spacing={2.5}>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}><FormTextField name="name" label="Tier Name" /></Grid>
                    <Grid size={{ xs: 12, md: 3 }}><FormTextField name="tierCode" label="Tier Code" /></Grid>
                    <Grid size={{ xs: 12, md: 3 }}><FormTextField name="level" label="Level" type="number" /></Grid>
                  </Grid>
                  <FormTextField name="description" label="Description" multiline rows={2} />
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 4 }}><FormTextField name="minMonthlyNetRevenue" label="Min Monthly Net Revenue" type="number" /></Grid>
                    <Grid size={{ xs: 12, md: 4 }}><FormTextField name="minMonthlyCompletedOrders" label="Min Monthly Orders" type="number" /></Grid>
                    <Grid size={{ xs: 12, md: 4 }}><FormTextField name="evaluationWindowMonths" label="Evaluation Window (months)" type="number" /></Grid>
                  </Grid>
                  <FormTextField name="benefitNote" label="Benefit Note" multiline rows={2} />
                  <Stack direction="row" spacing={2} sx={{ pt: 1 }}>
                    <Button component={Link} href="/admin/tiers" variant="outlined">Cancel</Button>
                    <Button type="submit" variant="contained">Save Changes</Button>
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
