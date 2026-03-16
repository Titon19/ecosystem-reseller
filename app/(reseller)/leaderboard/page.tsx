'use client';

import {
  Box,
  Grid,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  Stack,
  ToggleButtonGroup,
  ToggleButton,
  Divider,
  Alert,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import {
  TrophyIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
} from '@heroicons/react/24/solid';
import {
  ChartBarIcon,
  ShoppingCartIcon,
  BanknotesIcon,
  CubeIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { storage } from '@/utils/storage';
import { LEADERBOARD_PERIODS_KEY, LEADERBOARD_RESULTS_KEY, RESELLER_KEY } from '@/utils/seed';
import {
  LeaderboardPeriod,
  LeaderboardResult,
  LeaderboardPeriodType,
  Reseller,
} from '@/types/schema';
import { formatCurrency } from '@/utils/formatters';
import { useState, useMemo } from 'react';

const PERIOD_LABELS: Record<string, string> = {
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
};

const TIER_COLORS: Record<string, string> = {
  Bronze: '#cd7f32',
  Silver: '#a0a0a0',
  Gold: '#ffd700',
  Platinum: '#e5e4e2',
};

// Mock reseller names for the leaderboard (in real app this comes from API)
const RESELLER_NAMES: Record<number, { name: string; store: string; avatar: string }> = {
  1: { name: 'Budi Santoso', store: 'Berkah Abadi Store', avatar: 'BS' },
  101: { name: 'Siti Aminah', store: 'Aminah Jaya', avatar: 'SA' },
  102: { name: 'Andi Wijaya', store: 'Wijaya Cell', avatar: 'AW' },
  103: { name: 'Dewi Lestari', store: 'Dewi Store', avatar: 'DL' },
  104: { name: 'Eko Putra', store: 'Eko Mandiri', avatar: 'EP' },
  105: { name: 'Rina Marlina', store: 'Rina Shop', avatar: 'RM' },
  106: { name: 'Fajar Hidayat', store: 'Fajar Jaya', avatar: 'FH' },
  107: { name: 'Gita Permata', store: 'Permata Store', avatar: 'GP' },
  108: { name: 'Hendra Kusuma', store: 'Hendra Cell', avatar: 'HK' },
  109: { name: 'Indah Sari', store: 'Indah Mart', avatar: 'IS' },
};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <TrophyIcon className="w-5 h-5" style={{ color: '#ffd700' }} />;
  if (rank === 2) return <TrophyIcon className="w-5 h-5" style={{ color: '#a0a0a0' }} />;
  if (rank === 3) return <TrophyIcon className="w-5 h-5" style={{ color: '#cd7f32' }} />;
  return <Typography variant="body2" fontWeight={700} color="text.secondary">#{rank}</Typography>;
}

function RankDelta({ delta }: { delta?: number }) {
  if (delta === undefined || delta === null) return <Typography variant="caption" color="text.disabled">-</Typography>;
  if (delta > 0) return (
    <Stack direction="row" spacing={0.3} alignItems="center">
      <ArrowTrendingUpIcon className="w-3.5 h-3.5" style={{ color: '#10b981' }} />
      <Typography variant="caption" fontWeight={700} color="success.main">+{delta}</Typography>
    </Stack>
  );
  if (delta < 0) return (
    <Stack direction="row" spacing={0.3} alignItems="center">
      <ArrowTrendingDownIcon className="w-3.5 h-3.5" style={{ color: '#ef4444' }} />
      <Typography variant="caption" fontWeight={700} color="error.main">{delta}</Typography>
    </Stack>
  );
  return <Typography variant="caption" color="text.disabled">-</Typography>;
}

export default function LeaderboardPage() {
  const [periodType, setPeriodType] = useState<string>(LeaderboardPeriodType.MONTHLY);
  const [periods] = useState<LeaderboardPeriod[]>(() => storage.get<LeaderboardPeriod[]>(LEADERBOARD_PERIODS_KEY) || []);
  const [results] = useState<LeaderboardResult[]>(() => storage.get<LeaderboardResult[]>(LEADERBOARD_RESULTS_KEY) || []);
  const [reseller] = useState<Reseller | null>(() => storage.get<Reseller>(RESELLER_KEY) || null);

  const currentResellerId = reseller?.id || 1;

  // Get the latest period for selected type
  const currentPeriod = useMemo(() => {
    return periods
      .filter(p => p.periodType === periodType)
      .sort((a, b) => b.id - a.id)[0] || null;
  }, [periods, periodType]);

  // Results for this period, sorted by rank
  const periodResults = useMemo(() => {
    if (!currentPeriod) return [];
    return results
      .filter(r => r.periodId === currentPeriod.id)
      .sort((a, b) => a.rank - b.rank);
  }, [results, currentPeriod]);

  // My result
  const myResult = useMemo(() => {
    return periodResults.find(r => r.resellerId === currentResellerId) || null;
  }, [periodResults, currentResellerId]);

  const totalParticipants = periodResults.length;

  return (
    <>
      <PageHeader
        title="Leaderboard"
        subtitle="Track your performance and see how you rank among other resellers"
      />

      {/* Period Selector */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <ToggleButtonGroup
          value={periodType}
          exclusive
          onChange={(_, val) => val && setPeriodType(val)}
          size="small"
        >
          <ToggleButton value={LeaderboardPeriodType.WEEKLY}>Weekly</ToggleButton>
          <ToggleButton value={LeaderboardPeriodType.MONTHLY}>Monthly</ToggleButton>
        </ToggleButtonGroup>

        {currentPeriod && (
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label={currentPeriod.status === 'OPEN' ? 'Live' : 'Finalized'}
              size="small"
              color={currentPeriod.status === 'OPEN' ? 'success' : 'default'}
              sx={{ fontWeight: 600, fontSize: '0.7rem' }}
            />
            <Typography variant="caption" color="text.secondary">
              {currentPeriod.periodKey} &bull; {currentPeriod.startDate} to {currentPeriod.endDate}
            </Typography>
          </Stack>
        )}
      </Box>

      {/* My Performance Hero */}
      {myResult ? (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Rank Card */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{
              p: 3,
              bgcolor: 'primary.main',
              color: 'white',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <TrophyIcon className="w-24 h-24" style={{ position: 'absolute', right: -8, bottom: -8, opacity: 0.1, color: '#ffd700' }} />
              <Typography variant="overline" sx={{ opacity: 0.8, letterSpacing: 1 }}>Your Current Rank</Typography>
              <Stack direction="row" spacing={2} alignItems="baseline" sx={{ mt: 0.5 }}>
                <Typography variant="h2" fontWeight={800}>#{myResult.rank}</Typography>
                <RankDelta delta={myResult.rankDelta} />
              </Stack>
              <Typography variant="body2" sx={{ mt: 1.5, opacity: 0.9 }}>
                out of <strong>{totalParticipants}</strong> resellers
              </Typography>
              {myResult.tierNameSnapshot && (
                <Chip
                  label={myResult.tierNameSnapshot}
                  size="small"
                  sx={{
                    mt: 1.5,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    fontWeight: 700,
                    fontSize: '0.7rem',
                  }}
                />
              )}
            </Card>
          </Grid>

          {/* Score + Key Metrics */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>
                Your Performance — {PERIOD_LABELS[periodType] || periodType}
              </Typography>
              <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5 }}>
                {formatCurrency(myResult.netRevenue)} <Typography component="span" variant="body2" color="text.secondary">net revenue</Typography>
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Grid container spacing={2}>
                <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
                  <Stack spacing={0.5} alignItems="center" sx={{ textAlign: 'center' }}>
                    <BanknotesIcon className="w-5 h-5" style={{ color: '#10b981' }} />
                    <Typography variant="caption" color="text.secondary">Net Revenue</Typography>
                    <Typography variant="body2" fontWeight={700}>{formatCurrency(myResult.netRevenue)}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
                  <Stack spacing={0.5} alignItems="center" sx={{ textAlign: 'center' }}>
                    <ShoppingCartIcon className="w-5 h-5" style={{ color: '#3b82f6' }} />
                    <Typography variant="caption" color="text.secondary">Paid Orders</Typography>
                    <Typography variant="body2" fontWeight={700}>{myResult.paidOrdersCount}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
                  <Stack spacing={0.5} alignItems="center" sx={{ textAlign: 'center' }}>
                    <ChartBarIcon className="w-5 h-5" style={{ color: '#8b5cf6' }} />
                    <Typography variant="caption" color="text.secondary">Completed</Typography>
                    <Typography variant="body2" fontWeight={700}>{myResult.completedOrdersCount}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
                  <Stack spacing={0.5} alignItems="center" sx={{ textAlign: 'center' }}>
                    <CubeIcon className="w-5 h-5" style={{ color: '#f59e0b' }} />
                    <Typography variant="caption" color="text.secondary">Items Sold</Typography>
                    <Typography variant="body2" fontWeight={700}>{myResult.itemsQty}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
                  <Stack spacing={0.5} alignItems="center" sx={{ textAlign: 'center' }}>
                    <ExclamationTriangleIcon className="w-5 h-5" style={{ color: '#ef4444' }} />
                    <Typography variant="caption" color="text.secondary">Claims</Typography>
                    <Typography variant="body2" fontWeight={700}>{myResult.claimCount}</Typography>
                  </Stack>
                </Grid>
              </Grid>
            </Card>
          </Grid>
        </Grid>
      ) : (
        <Alert severity="info" sx={{ mb: 4, borderRadius: 2 }}>
          You don&apos;t have any leaderboard data for this period yet. Start selling to appear on the leaderboard!
        </Alert>
      )}

      {/* Revenue comparison cards */}
      {myResult && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ p: 2.5 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>Gross Revenue</Typography>
              <Typography variant="h6" fontWeight={800} sx={{ mt: 0.5 }}>{formatCurrency(myResult.grossRevenue)}</Typography>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ p: 2.5 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>Net Revenue</Typography>
              <Typography variant="h6" fontWeight={800} color="success.main" sx={{ mt: 0.5 }}>{formatCurrency(myResult.netRevenue)}</Typography>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ p: 2.5 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>Refund Amount</Typography>
              <Typography variant="h6" fontWeight={800} color={myResult.refundAmount > 0 ? 'error.main' : 'text.primary'} sx={{ mt: 0.5 }}>
                {formatCurrency(myResult.refundAmount)}
              </Typography>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ p: 2.5 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>Paid Orders</Typography>
              <Typography variant="h6" fontWeight={800} color="primary.main" sx={{ mt: 0.5 }}>{myResult.paidOrdersCount}</Typography>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Ranking Table */}
      <Card sx={{ p: 0 }}>
        <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="subtitle1" fontWeight={700}>
            Ranking — {PERIOD_LABELS[periodType] || periodType}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {totalParticipants} resellers
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.default' }}>
              <TableRow>
                <TableCell width={60}>Rank</TableCell>
                <TableCell width={50}></TableCell>
                <TableCell>Reseller</TableCell>
                <TableCell>Tier</TableCell>
                <TableCell align="right">Gross Revenue</TableCell>
                <TableCell align="right">Net Revenue</TableCell>
                <TableCell align="right">Orders</TableCell>
                <TableCell align="right">Items</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {periodResults.map((result) => {
                const isMe = result.resellerId === currentResellerId;
                const info = RESELLER_NAMES[result.resellerId] || { name: `Reseller #${result.resellerId}`, store: '-', avatar: 'R' + result.resellerId };
                return (
                  <TableRow
                    key={result.id}
                    hover
                    sx={{
                      bgcolor: isMe ? 'primary.main' + '08' : 'inherit',
                      borderLeft: isMe ? '3px solid' : 'none',
                      borderLeftColor: isMe ? 'primary.main' : 'transparent',
                    }}
                  >
                    <TableCell>
                      <RankBadge rank={result.rank} />
                    </TableCell>
                    <TableCell sx={{ px: 0 }}>
                      <RankDelta delta={result.rankDelta} />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            bgcolor: isMe ? 'primary.main' : 'grey.300',
                            color: isMe ? 'white' : 'text.secondary',
                          }}
                        >
                          {info.avatar}
                        </Avatar>
                        <Box>
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            <Typography variant="body2" fontWeight={isMe ? 800 : 600}>
                              {info.name}
                            </Typography>
                            {isMe && (
                              <Chip
                                label="You"
                                size="small"
                                color="primary"
                                sx={{ height: 16, fontSize: '0.55rem', fontWeight: 700 }}
                              />
                            )}
                          </Stack>
                          <Typography variant="caption" color="text.secondary">{info.store}</Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      {result.tierNameSnapshot && (
                        <Chip
                          label={result.tierNameSnapshot}
                          size="small"
                          variant="outlined"
                          sx={{
                            fontWeight: 600,
                            fontSize: '0.65rem',
                            borderColor: TIER_COLORS[result.tierNameSnapshot] || '#ccc',
                            color: TIER_COLORS[result.tierNameSnapshot] || '#666',
                          }}
                        />
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={600}>
                        {formatCurrency(result.grossRevenue)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={800} color="primary.main">
                        {formatCurrency(result.netRevenue)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">{result.paidOrdersCount}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">{result.itemsQty}</Typography>
                    </TableCell>
                  </TableRow>
                );
              })}
              {periodResults.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                    <Typography color="text.secondary">No leaderboard data for this period.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </>
  );
}
