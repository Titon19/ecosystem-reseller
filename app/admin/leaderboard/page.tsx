                        'use client';

import {
  Box, Grid, Typography, Card, Chip, Stack, ToggleButtonGroup, ToggleButton,
  Button, Divider, Avatar, IconButton, TextField, InputAdornment,
  MenuItem, FormControl, Select,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import SummaryCard from '@/components/ui/SummaryCard';
import { TrophyIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/solid';
import {
  ChatBubbleLeftRightIcon, MapPinIcon, ClipboardDocumentListIcon,
  BanknotesIcon, UserGroupIcon, MagnifyingGlassIcon, ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { LEADERBOARD_PERIODS_KEY, LEADERBOARD_RESULTS_KEY } from '@/utils/seed';
import { LeaderboardPeriod, LeaderboardResult, LeaderboardPeriodType, LeaderboardPeriodStatus } from '@/types/schema';
import { formatCurrency } from '@/utils/formatters';
import { useState, useMemo, useEffect } from 'react';

const TIER_COLORS: Record<string, string> = { Bronze: '#cd7f32', Silver: '#a0a0a0', Gold: '#ffd700' };

// Mock reseller data for admin leaderboard cards
const RESELLER_DATA: Record<number, { name: string; owner: string; store: string; city: string; phone: string; avatar: string }> = {
  1: { name: 'Berkah Abadi Store', owner: 'Budi Santoso', store: 'Berkah Abadi', city: 'Jakarta', phone: '081234567890', avatar: 'BA' },
  101: { name: 'Aminah Jaya', owner: 'Siti Aminah', store: 'Aminah Jaya', city: 'Bandung', phone: '081298765432', avatar: 'AJ' },
  102: { name: 'Wijaya Cell', owner: 'Andi Wijaya', store: 'Wijaya Cell', city: 'Surabaya', phone: '081345678901', avatar: 'WC' },
  103: { name: 'Dewi Store', owner: 'Dewi Lestari', store: 'Dewi Store', city: 'Yogyakarta', phone: '081456789012', avatar: 'DS' },
  104: { name: 'Eko Mandiri', owner: 'Eko Putra', store: 'Eko Mandiri', city: 'Semarang', phone: '081567890123', avatar: 'EM' },
  105: { name: 'Rina Shop', owner: 'Rina Marlina', store: 'Rina Shop', city: 'Medan', phone: '081678901234', avatar: 'RS' },
  106: { name: 'Fajar Jaya', owner: 'Fajar Hidayat', store: 'Fajar Jaya', city: 'Makassar', phone: '081789012345', avatar: 'FJ' },
  107: { name: 'Permata Store', owner: 'Gita Permata', store: 'Permata Store', city: 'Jakarta', phone: '081890123456', avatar: 'PS' },
  108: { name: 'Hendra Cell', owner: 'Hendra Kusuma', store: 'Hendra Cell', city: 'Bandung', phone: '081901234567', avatar: 'HC' },
  109: { name: 'Indah Mart', owner: 'Indah Sari', store: 'Indah Mart', city: 'Bali', phone: '081012345678', avatar: 'IM' },
};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <TrophyIcon className="w-5 h-5" style={{ color: '#ffd700' }} />;
  if (rank === 2) return <TrophyIcon className="w-5 h-5" style={{ color: '#a0a0a0' }} />;
  if (rank === 3) return <TrophyIcon className="w-5 h-5" style={{ color: '#cd7f32' }} />;
  return <Typography variant="body2" fontWeight={700} color="text.secondary">#{rank}</Typography>;
}

export default function AdminLeaderboardPage() {
  const [periodType, setPeriodType] = useState<string>(LeaderboardPeriodType.MONTHLY);
  const [periods, setPeriods] = useState<LeaderboardPeriod[]>([]);
  const [results, setResults] = useState<LeaderboardResult[]>([]);
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');

  useEffect(() => {
    setPeriods(storage.get<LeaderboardPeriod[]>(LEADERBOARD_PERIODS_KEY) || []);
    setResults(storage.get<LeaderboardResult[]>(LEADERBOARD_RESULTS_KEY) || []);
  }, []);

  const currentPeriod = useMemo(() =>
    periods.filter(p => p.periodType === periodType).sort((a, b) => b.id - a.id)[0] || null,
  [periods, periodType]);

  const periodResults = useMemo(() => {
    if (!currentPeriod) return [];
    let filtered = results.filter(r => r.periodId === currentPeriod.id).sort((a, b) => a.rank - b.rank);

    if (search) {
      filtered = filtered.filter(r => {
        const info = RESELLER_DATA[r.resellerId];
        return info && (info.name.toLowerCase().includes(search.toLowerCase()) || info.owner.toLowerCase().includes(search.toLowerCase()));
      });
    }
    if (tierFilter !== 'all') {
      filtered = filtered.filter(r => r.tierNameSnapshot === tierFilter);
    }
    if (cityFilter !== 'all') {
      filtered = filtered.filter(r => RESELLER_DATA[r.resellerId]?.city === cityFilter);
    }

    return filtered;
  }, [results, currentPeriod, search, tierFilter, cityFilter]);

  // Get unique tiers and cities for filters
  const allResults = useMemo(() => currentPeriod ? results.filter(r => r.periodId === currentPeriod.id) : [], [results, currentPeriod]);
  const tierOptions = useMemo(() => [...new Set(allResults.map(r => r.tierNameSnapshot).filter(Boolean))], [allResults]);
  const cityOptions = useMemo(() => [...new Set(allResults.map(r => RESELLER_DATA[r.resellerId]?.city).filter(Boolean))], [allResults]);

  // Summary stats
  const totalResellers = allResults.length;
  const totalRevenue = allResults.reduce((a, r) => a + r.netRevenue, 0);
  const totalOrders = allResults.reduce((a, r) => a + r.paidOrdersCount, 0);
  const totalClaims = allResults.reduce((a, r) => a + r.claimCount, 0);

  const handleFinalize = () => {
    if (!currentPeriod) return;
    const updated = periods.map(p => p.id === currentPeriod.id ? { ...p, status: LeaderboardPeriodStatus.FINALIZED, finalizedAt: new Date().toISOString(), updatedAt: new Date().toISOString() } : p);
    storage.set(LEADERBOARD_PERIODS_KEY, updated);
    setPeriods(updated);
  };

  const handleWhatsApp = (resellerId: number) => {
    const info = RESELLER_DATA[resellerId];
    if (!info) return;
    const message = `Halo ${info.owner} dari ${info.name}, ini dari tim Foodstocks. Kami ingin menginformasikan terkait performa leaderboard Anda.`;
    window.open(`https://wa.me/62${info.phone.slice(1)}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <>
      <PageHeader
        title="Leaderboard"
        subtitle="Monitor reseller performance and rankings"
        action={
          currentPeriod?.status === 'OPEN' ? (
            <Button variant="contained" size="small" onClick={handleFinalize}>Finalize Period</Button>
          ) : undefined
        }
      />

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <SummaryCard title="Total Resellers" value={totalResellers} icon={UserGroupIcon} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <SummaryCard title="Total Net Revenue" value={formatCurrency(totalRevenue)} icon={BanknotesIcon} color="#059669" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <SummaryCard title="Total Orders" value={totalOrders} icon={ClipboardDocumentListIcon} color="#3b82f6" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <SummaryCard title="Total Claims" value={totalClaims} icon={ExclamationTriangleIcon} color="#dc2626" />
        </Grid>
      </Grid>

      {/* Controls */}
      <Card sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 3 }}>
            <ToggleButtonGroup value={periodType} exclusive onChange={(_, v) => v && setPeriodType(v)} size="small" fullWidth>
              <ToggleButton value={LeaderboardPeriodType.WEEKLY}>Weekly</ToggleButton>
              <ToggleButton value={LeaderboardPeriodType.MONTHLY}>Monthly</ToggleButton>
            </ToggleButtonGroup>
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField fullWidth placeholder="Search reseller..." value={search} onChange={(e) => setSearch(e.target.value)} size="small" InputProps={{ startAdornment: <InputAdornment position="start"><MagnifyingGlassIcon className="w-4 h-4 text-slate-400" /></InputAdornment> }} />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <FormControl fullWidth size="small">
              <Select value={tierFilter} onChange={(e) => setTierFilter(e.target.value)} displayEmpty>
                <MenuItem value="all">All Tiers</MenuItem>
                {tierOptions.map(t => <MenuItem key={t} value={t!}>{t}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <FormControl fullWidth size="small">
              <Select value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} displayEmpty>
                <MenuItem value="all">All Cities</MenuItem>
                {cityOptions.map(c => <MenuItem key={c} value={c!}>{c}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            {currentPeriod && (
              <Stack direction="row" spacing={1} alignItems="center" justifyContent="flex-end">
                <Chip label={currentPeriod.status === 'OPEN' ? 'Live' : 'Finalized'} size="small" color={currentPeriod.status === 'OPEN' ? 'success' : 'default'} sx={{ fontWeight: 600 }} />
                <Typography variant="caption" color="text.secondary">{currentPeriod.periodKey}</Typography>
              </Stack>
            )}
          </Grid>
        </Grid>
      </Card>

      {/* Reseller Cards Grid */}
      <Grid container spacing={3}>
        {periodResults.map((r) => {
          const info = RESELLER_DATA[r.resellerId] || { name: `Reseller #${r.resellerId}`, owner: '-', store: '-', city: '-', phone: '', avatar: 'R' };
          const rankDelta = r.rankDelta;

          return (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={r.id}>
              <Card sx={{ p: 0, height: '100%', display: 'flex', flexDirection: 'column' }}>
                {/* Card Header */}
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <RankBadge rank={r.rank} />
                    {rankDelta && rankDelta > 0 && (
                      <Stack direction="row" spacing={0.2} alignItems="center">
                        <ArrowTrendingUpIcon className="w-3 h-3" style={{ color: '#10b981' }} />
                        <Typography variant="caption" color="success.main" fontWeight={700}>+{rankDelta}</Typography>
                      </Stack>
                    )}
                    {rankDelta && rankDelta < 0 && (
                      <Stack direction="row" spacing={0.2} alignItems="center">
                        <ArrowTrendingDownIcon className="w-3 h-3" style={{ color: '#ef4444' }} />
                        <Typography variant="caption" color="error.main" fontWeight={700}>{rankDelta}</Typography>
                      </Stack>
                    )}
                  </Stack>
                  <Stack direction="row" spacing={0.5}>
                    {r.tierNameSnapshot && (
                      <Chip
                        label={`dari ${r.tierNameSnapshot}`}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.6rem', height: 20, borderColor: TIER_COLORS[r.tierNameSnapshot] || '#ccc' }}
                      />
                    )}
                    <IconButton size="small" onClick={() => handleWhatsApp(r.resellerId)} color="success">
                      <ChatBubbleLeftRightIcon className="w-4 h-4" />
                    </IconButton>
                  </Stack>
                </Box>

                {/* Owner Info */}
                <Box sx={{ px: 2, pb: 1.5 }}>
                  <Typography variant="subtitle1" fontWeight={700} noWrap>{info.owner}</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <MapPinIcon className="w-3 h-3" style={{ color: '#ef4444' }} />
                    <Typography variant="caption" color="text.secondary">{info.city}</Typography>
                    <Typography variant="caption" color="text.disabled">&bull;</Typography>
                    <Typography variant="caption" color="text.secondary">{info.store}</Typography>
                  </Stack>
                </Box>

                <Divider />

                {/* Metrics */}
                <Box sx={{ p: 2, flexGrow: 1 }}>
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="text.secondary">Net Revenue</Typography>
                      <Typography variant="body2" fontWeight={800} color="primary.main">{formatCurrency(r.netRevenue)}</Typography>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="text.secondary">Gross Revenue</Typography>
                      <Typography variant="body2" fontWeight={600}>{formatCurrency(r.grossRevenue)}</Typography>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="text.secondary">Paid Orders</Typography>
                      <Typography variant="body2" fontWeight={700}>{r.paidOrdersCount}</Typography>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="text.secondary">Completed</Typography>
                      <Typography variant="body2" fontWeight={700}>{r.completedOrdersCount}</Typography>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="text.secondary">Items Sold</Typography>
                      <Typography variant="body2" fontWeight={600}>{r.itemsQty}</Typography>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="text.secondary">Claims</Typography>
                      <Typography variant="body2" fontWeight={600} color={r.claimCount > 0 ? 'error.main' : 'text.primary'}>{r.claimCount}</Typography>
                    </Grid>
                  </Grid>
                  {r.refundAmount > 0 && (
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">Refund</Typography>
                      <Typography variant="body2" fontWeight={600} color="error.main">{formatCurrency(r.refundAmount)}</Typography>
                    </Box>
                  )}
                </Box>

                {/* Footer */}
                {info.phone && (
                  <>
                    <Divider />
                    <Box sx={{ p: 1.5, display: 'flex', justifyContent: 'center' }}>
                      <Button
                        size="small"
                        color="success"
                        startIcon={<ChatBubbleLeftRightIcon className="w-4 h-4" />}
                        onClick={() => handleWhatsApp(r.resellerId)}
                        sx={{ fontSize: '0.75rem' }}
                      >
                        WhatsApp
                      </Button>
                    </Box>
                  </>
                )}
              </Card>
            </Grid>
          );
        })}

        {periodResults.length === 0 && (
          <Grid size={{ xs: 12 }}>
            <Card sx={{ p: 8, textAlign: 'center' }}>
              <Typography color="text.secondary">No results for this period.</Typography>
            </Card>
          </Grid>
        )}
      </Grid>
    </>
  );
}
