'use client';

import { Box, Grid, Typography, Card, Stack, Divider, Chip, Button, IconButton } from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { CheckCircleIcon, PencilIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { TIERS_KEY, RESELLERS_KEY } from '@/utils/seed';
import { ResellerTier, Reseller } from '@/types/schema';
import { formatCurrency } from '@/utils/formatters';
import { useState, useEffect } from 'react';
import Link from 'next/link';

const TIER_COLORS: Record<string, string> = { Bronze: '#cd7f32', Silver: '#a0a0a0', Gold: '#ffd700' };

export default function AdminTiersPage() {
  const [tiers, setTiers] = useState<ResellerTier[]>([]);
  const [resellers, setResellers] = useState<Reseller[]>([]);

  useEffect(() => {
    setTiers((storage.get<ResellerTier[]>(TIERS_KEY) || []).sort((a, b) => a.level - b.level));
    setResellers(storage.get<Reseller[]>(RESELLERS_KEY) || []);
  }, []);

  const handleDelete = (id: number) => {
    const updated = tiers.filter(t => t.id !== id);
    storage.set(TIERS_KEY, updated);
    setTiers(updated);
  };

  return (
    <>
      <PageHeader
        title="Tier Management"
        subtitle="Manage reseller pricing tiers"
        action={
          <Button component={Link} href="/admin/tiers/create" variant="contained" startIcon={<PlusIcon className="w-4 h-4" />}>
            Create Tier
          </Button>
        }
      />

      <Grid container spacing={3}>
        {tiers.map(tier => {
          const resellerCount = resellers.filter(r => r.currentTierId === tier.id).length;
          return (
            <Grid size={{ xs: 12, md: 4 }} key={tier.id}>
              <Card sx={{ p: 3, height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: TIER_COLORS[tier.name] || '#ccc' }} />
                    <Typography variant="h6" fontWeight={700}>{tier.name}</Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.5}>
                    <IconButton component={Link} href={`/admin/tiers/${tier.id}`} size="small"><PencilIcon className="w-4 h-4" /></IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(tier.id)}><TrashIcon className="w-4 h-4" /></IconButton>
                  </Stack>
                </Stack>

                <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                  <Chip label={`Level ${tier.level}`} size="small" sx={{ fontWeight: 600 }} />
                  <Chip label={tier.tierCode} size="small" variant="outlined" sx={{ fontSize: '0.65rem' }} />
                  <Chip label={`${resellerCount} resellers`} size="small" variant="outlined" color="primary" sx={{ fontSize: '0.65rem' }} />
                </Stack>

                <Divider sx={{ mb: 2 }} />

                <Stack spacing={1.5}>
                  <Box><Typography variant="caption" color="text.secondary">Min Revenue / month</Typography><Typography variant="body2" fontWeight={700}>{tier.minMonthlyNetRevenue && Number(tier.minMonthlyNetRevenue) > 0 ? formatCurrency(Number(tier.minMonthlyNetRevenue)) : 'No minimum'}</Typography></Box>
                  <Box><Typography variant="caption" color="text.secondary">Min Orders / month</Typography><Typography variant="body2" fontWeight={700}>{tier.minMonthlyCompletedOrders && tier.minMonthlyCompletedOrders > 0 ? `${tier.minMonthlyCompletedOrders} orders` : 'No minimum'}</Typography></Box>
                  <Box><Typography variant="caption" color="text.secondary">Evaluation Window</Typography><Typography variant="body2" fontWeight={700}>{tier.evaluationWindowMonths} month(s)</Typography></Box>
                </Stack>

                {tier.benefitNote && (<><Divider sx={{ my: 2 }} /><Stack direction="row" spacing={1} alignItems="flex-start"><CheckCircleIcon className="w-4 h-4 flex-shrink-0" style={{ color: '#10b981', marginTop: 1 }} /><Typography variant="caption" color="text.secondary">{tier.benefitNote}</Typography></Stack></>)}
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </>
  );
}
