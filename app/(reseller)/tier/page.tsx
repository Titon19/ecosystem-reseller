'use client';

import {
  Box,
  Grid,
  Typography,
  Card,
  Stack,
  LinearProgress,
  Divider,
  Chip,
  Alert,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import { StarIcon, CheckCircleIcon } from '@heroicons/react/24/solid';
import {
  CheckCircleIcon as CheckOutlineIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { RESELLER_KEY, TIERS_KEY } from '@/utils/seed';
import { Reseller, ResellerTier } from '@/types/schema';
import { formatCurrency } from '@/utils/formatters';
import { useState, useMemo, useEffect } from 'react';

const TIER_COLORS: Record<string, string> = {
  Bronze: '#cd7f32',
  Silver: '#a0a0a0',
  Gold: '#ffd700',
};

export default function TierPage() {
  const [reseller, setReseller] = useState<Reseller | null>(null);
  const [tiers, setTiers] = useState<ResellerTier[]>([]);

  useEffect(() => {
    setReseller(storage.get<Reseller>(RESELLER_KEY) || null);
    setTiers((storage.get<ResellerTier[]>(TIERS_KEY) || []).sort((a, b) => a.level - b.level));
  }, []);

  const currentTier = useMemo(() => {
    if (!reseller?.currentTierId) return tiers[0] || null;
    return tiers.find(t => t.id === reseller.currentTierId) || tiers[0] || null;
  }, [reseller, tiers]);

  const currentTierIndex = useMemo(() => {
    if (!currentTier) return 0;
    return tiers.findIndex(t => t.id === currentTier.id);
  }, [currentTier, tiers]);

  const nextTier = useMemo(() => {
    if (currentTierIndex < tiers.length - 1) return tiers[currentTierIndex + 1];
    return null;
  }, [tiers, currentTierIndex]);

  if (!currentTier || tiers.length === 0) {
    return (
      <>
        <PageHeader title="Membership Tier" subtitle="Your reseller tier information" />
        <Alert severity="info">Tier data is not available yet.</Alert>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Membership Tier"
        subtitle="Your current tier and upgrade requirements"
      />

      {/* Hero Card */}
      <Card
        sx={{
          p: { xs: 3, md: 4 },
          mb: 4,
          background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box sx={{ position: 'absolute', top: -20, right: -20, opacity: 0.08, transform: 'rotate(15deg)' }}>
          <StarIcon className="w-56 h-56" />
        </Box>

        <Grid container spacing={4} alignItems="center">
          <Grid size={{ xs: 12, md: 5 }}>
            <Typography variant="overline" sx={{ letterSpacing: 2, opacity: 0.7 }}>Current Tier</Typography>
            <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 0.5 }}>
              <Typography variant="h3" fontWeight={800}>{currentTier.name}</Typography>
              <Chip
                label={`Level ${currentTier.level}`}
                size="small"
                sx={{ bgcolor: TIER_COLORS[currentTier.name] || '#ccc', color: '#1e293b', fontWeight: 700 }}
              />
            </Stack>
            {reseller && (
              <Typography variant="body2" sx={{ mt: 1, opacity: 0.6 }}>
                {reseller.companyName}
              </Typography>
            )}
          </Grid>

          {nextTier ? (
            <Grid size={{ xs: 12, md: 7 }}>
              <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                <Typography variant="body2" fontWeight={600}>Progress to {nextTier.name}</Typography>
                <Typography variant="body2" fontWeight={700}>
                  Target: {nextTier.minMonthlyNetRevenue ? formatCurrency(nextTier.minMonthlyNetRevenue) : '-'}/mo
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={40}
                sx={{
                  height: 10,
                  borderRadius: 5,
                  bgcolor: 'rgba(255,255,255,0.1)',
                  '& .MuiLinearProgress-bar': { borderRadius: 5, bgcolor: TIER_COLORS[nextTier.name] || '#ffd700' }
                }}
              />
              <Typography variant="caption" sx={{ mt: 1, display: 'block', opacity: 0.7 }}>
                {nextTier.minMonthlyNetRevenue ? `${formatCurrency(nextTier.minMonthlyNetRevenue)} net revenue` : ''}
                {nextTier.minMonthlyNetRevenue && nextTier.minMonthlyCompletedOrders ? ' + ' : ''}
                {nextTier.minMonthlyCompletedOrders ? `${nextTier.minMonthlyCompletedOrders} orders/mo` : ''}
                {' '}required to upgrade.
              </Typography>
            </Grid>
          ) : (
            <Grid size={{ xs: 12, md: 7 }}>
              <Alert severity="success" sx={{ bgcolor: 'rgba(16,185,129,0.15)', color: 'white', borderRadius: 2, '& .MuiAlert-icon': { color: '#10b981' } }}>
                You are at the highest tier!
              </Alert>
            </Grid>
          )}
        </Grid>
      </Card>

      {/* Tier Cards - Full Width */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>All Tiers</Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {tiers.map((tier) => {
          const isCurrent = tier.id === currentTier.id;
          const isAbove = tier.level > currentTier.level;
          const isBelow = tier.level < currentTier.level;
          return (
            <Grid size={{ xs: 12, md: 4 }} key={tier.id}>
              <Card
                sx={{
                  p: 3,
                  height: '100%',
                  border: isCurrent ? '2px solid' : '1px solid',
                  borderColor: isCurrent ? 'primary.main' : 'divider',
                  bgcolor: isCurrent ? 'primary.main' + '05' : 'background.paper',
                  opacity: isBelow ? 0.6 : 1,
                }}
              >
                {/* Header */}
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: TIER_COLORS[tier.name] || '#ccc', flexShrink: 0 }} />
                    <Typography variant="subtitle1" fontWeight={700}>{tier.name}</Typography>
                  </Stack>
                  {isCurrent && <Chip label="Current" color="primary" size="small" sx={{ fontWeight: 600, height: 22 }} />}
                  {isAbove && <ArrowTrendingUpIcon className="w-4 h-4" style={{ color: '#94a3b8' }} />}
                </Stack>

                <Divider sx={{ mb: 2 }} />

                {/* Requirements */}
                <Stack spacing={1.5}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Min Revenue / month</Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {tier.minMonthlyNetRevenue && Number(tier.minMonthlyNetRevenue) > 0
                        ? formatCurrency(Number(tier.minMonthlyNetRevenue))
                        : 'No minimum'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Min Orders / month</Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {tier.minMonthlyCompletedOrders && tier.minMonthlyCompletedOrders > 0
                        ? `${tier.minMonthlyCompletedOrders} orders`
                        : 'No minimum'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Evaluation</Typography>
                    <Typography variant="body2" fontWeight={700}>{tier.evaluationWindowMonths} month window</Typography>
                  </Box>
                </Stack>

                {/* Benefit */}
                {tier.benefitNote && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Stack direction="row" spacing={1} alignItems="flex-start">
                      <CheckOutlineIcon className="w-4 h-4 flex-shrink-0" style={{ color: '#10b981', marginTop: 1 }} />
                      <Typography variant="caption" color="text.secondary">{tier.benefitNote}</Typography>
                    </Stack>
                  </>
                )}
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Bottom info row */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ p: 3, height: '100%' }}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>Your Current Requirements</Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack spacing={1.5}>
              {currentTier.minMonthlyNetRevenue && Number(currentTier.minMonthlyNetRevenue) > 0 && (
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <CheckCircleIcon className="w-4 h-4 flex-shrink-0" style={{ color: '#10b981' }} />
                  <Typography variant="body2">Revenue: <strong>{formatCurrency(Number(currentTier.minMonthlyNetRevenue))}</strong> / month</Typography>
                </Stack>
              )}
              {currentTier.minMonthlyCompletedOrders && currentTier.minMonthlyCompletedOrders > 0 && (
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <CheckCircleIcon className="w-4 h-4 flex-shrink-0" style={{ color: '#10b981' }} />
                  <Typography variant="body2">Orders: <strong>{currentTier.minMonthlyCompletedOrders}</strong> completed / month</Typography>
                </Stack>
              )}
              <Stack direction="row" spacing={1.5} alignItems="center">
                <ClockIcon className="w-4 h-4 flex-shrink-0" style={{ color: '#3b82f6' }} />
                <Typography variant="body2">Evaluated every <strong>{currentTier.evaluationWindowMonths} month(s)</strong></Typography>
              </Stack>
              {(!currentTier.minMonthlyNetRevenue || Number(currentTier.minMonthlyNetRevenue) === 0) &&
               (!currentTier.minMonthlyCompletedOrders || currentTier.minMonthlyCompletedOrders === 0) && (
                <Typography variant="body2" color="text.secondary">Base tier — no minimum requirements.</Typography>
              )}
            </Stack>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ p: 3, height: '100%' }}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>How It Works</Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack spacing={1}>
              <Typography variant="body2" color="text.secondary">
                Tiers are based on your <strong>net revenue</strong> and <strong>completed orders</strong> within the evaluation period.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Higher tiers get access to <strong>better product pricing</strong> through tier-based price rules.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                If performance drops below requirements, your tier may be adjusted at the next evaluation.
              </Typography>
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
