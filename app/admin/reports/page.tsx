'use client';

import {
  Box,
  Button,
  Card,
  CardActionArea,
  Grid,
  NoSsr,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import PageHeader from '@/components/ui/PageHeader';
import {
  ArrowDownTrayIcon,
  ArrowTopRightOnSquareIcon,
  BanknotesIcon,
  ClipboardDocumentListIcon,
  ExclamationTriangleIcon,
  TrophyIcon,
} from '@heroicons/react/24/outline';
import { useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { storage } from '@/utils/storage';
import {
  CLAIMS_KEY,
  LEADERBOARD_PERIODS_KEY,
  LEADERBOARD_RESULTS_KEY,
  ORDERS_KEY,
  REFUNDS_KEY,
  RESELLERS_KEY,
} from '@/utils/seed';
import {
  Claim,
  LeaderboardPeriod,
  LeaderboardResult,
  Order,
  RefundPayout,
  Reseller,
} from '@/types/schema';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { getStatusLabel } from '@/utils/constants';

type ReportType = 'orders' | 'claims' | 'refunds' | 'leaderboard';

const REPORT_OPTIONS: Array<{
  key: ReportType;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  accent: string;
}> = [
  {
    key: 'orders',
    title: 'Order Report',
    subtitle: 'Export laporan order per periode',
    icon: ClipboardDocumentListIcon,
    accent: '#dc2626',
  },
  {
    key: 'claims',
    title: 'Claim Report',
    subtitle: 'Export laporan claim per periode',
    icon: ExclamationTriangleIcon,
    accent: '#d97706',
  },
  {
    key: 'refunds',
    title: 'Refund Report',
    subtitle: 'Export laporan refund per periode',
    icon: BanknotesIcon,
    accent: '#2563eb',
  },
  {
    key: 'leaderboard',
    title: 'Leaderboard Report',
    subtitle: 'Export performa reseller',
    icon: TrophyIcon,
    accent: '#7c3aed',
  },
];

function toInputDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

function startOfCurrentMonth() {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth(), 1);
}

function isWithinRange(dateValue: string | undefined, startDate: string, endDate: string) {
  if (!dateValue) return false;

  const target = new Date(dateValue);
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  return target >= start && target <= end;
}

function overlapsRange(period: LeaderboardPeriod, startDate: string, endDate: string) {
  const rangeStart = new Date(startDate);
  const rangeEnd = new Date(endDate);
  rangeEnd.setHours(23, 59, 59, 999);

  const periodStart = new Date(period.startDate);
  const periodEnd = new Date(period.endDate);
  periodEnd.setHours(23, 59, 59, 999);

  return periodStart <= rangeEnd && periodEnd >= rangeStart;
}

function sanitizeFilename(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function escapeCsvCell(value: string | number) {
  const stringValue = String(value ?? '');
  const escaped = stringValue.replace(/"/g, '""');
  return `"${escaped}"`;
}

export default function AdminReportsPage() {
  const defaultStartDate = toInputDate(startOfCurrentMonth());
  const defaultEndDate = toInputDate(new Date());

  const [orders] = useState<Order[]>(() => storage.get<Order[]>(ORDERS_KEY) || []);
  const [claims] = useState<Claim[]>(() => storage.get<Claim[]>(CLAIMS_KEY) || []);
  const [refunds] = useState<RefundPayout[]>(() => storage.get<RefundPayout[]>(REFUNDS_KEY) || []);
  const [periods] = useState<LeaderboardPeriod[]>(() => storage.get<LeaderboardPeriod[]>(LEADERBOARD_PERIODS_KEY) || []);
  const [results] = useState<LeaderboardResult[]>(() => storage.get<LeaderboardResult[]>(LEADERBOARD_RESULTS_KEY) || []);
  const [resellers] = useState<Reseller[]>(() => storage.get<Reseller[]>(RESELLERS_KEY) || []);

  const [reportType, setReportType] = useState<ReportType>('orders');
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [endDate, setEndDate] = useState(defaultEndDate);

  const resellerLookup = useMemo(() => {
    return resellers.reduce<Record<number, Reseller>>((acc, reseller) => {
      acc[reseller.id] = reseller;
      return acc;
    }, {});
  }, [resellers]);

  const filteredOrders = useMemo(() => {
    return orders
      .filter((order) => isWithinRange(order.createdAt, startDate, endDate))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [endDate, orders, startDate]);

  const filteredClaims = useMemo(() => {
    return claims
      .filter((claim) => isWithinRange(claim.submittedAt || claim.createdAt, startDate, endDate))
      .sort((a, b) => new Date(b.submittedAt || b.createdAt).getTime() - new Date(a.submittedAt || a.createdAt).getTime());
  }, [claims, endDate, startDate]);

  const filteredRefunds = useMemo(() => {
    return refunds
      .filter((refund) => isWithinRange(refund.createdAt, startDate, endDate))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [endDate, refunds, startDate]);

  const relevantPeriods = useMemo(() => {
    return periods
      .filter((period) => overlapsRange(period, startDate, endDate))
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  }, [endDate, periods, startDate]);

  const leaderboardRows = useMemo(() => {
    const allowedPeriodIds = new Set(relevantPeriods.map((period) => period.id));
    const grouped = results
      .filter((result) => allowedPeriodIds.has(result.periodId))
      .reduce<
        Record<
          number,
          {
            resellerId: number;
            resellerName: string;
            periods: string[];
            bestRank: number;
            grossRevenue: number;
            netRevenue: number;
            paidOrdersCount: number;
            completedOrdersCount: number;
            claimCount: number;
            refundAmount: number;
          }
        >
      >((acc, row) => {
        const current = acc[row.resellerId] || {
          resellerId: row.resellerId,
          resellerName: resellerLookup[row.resellerId]?.companyName || `Reseller #${row.resellerId}`,
          periods: [],
          bestRank: row.rank,
          grossRevenue: 0,
          netRevenue: 0,
          paidOrdersCount: 0,
          completedOrdersCount: 0,
          claimCount: 0,
          refundAmount: 0,
        };

        const periodKey = relevantPeriods.find((period) => period.id === row.periodId)?.periodKey || `Period #${row.periodId}`;

        current.periods.push(periodKey);
        current.bestRank = Math.min(current.bestRank, row.rank);
        current.grossRevenue += row.grossRevenue;
        current.netRevenue += row.netRevenue;
        current.paidOrdersCount += row.paidOrdersCount;
        current.completedOrdersCount += row.completedOrdersCount;
        current.claimCount += row.claimCount;
        current.refundAmount += row.refundAmount;

        acc[row.resellerId] = current;
        return acc;
      }, {});

    return Object.values(grouped).sort((a, b) => b.netRevenue - a.netRevenue);
  }, [relevantPeriods, resellerLookup, results]);

  const previewRows = useMemo(() => {
    if (reportType === 'orders') return filteredOrders.length;
    if (reportType === 'claims') return filteredClaims.length;
    if (reportType === 'refunds') return filteredRefunds.length;
    return leaderboardRows.length;
  }, [filteredClaims.length, filteredOrders.length, filteredRefunds.length, leaderboardRows.length, reportType]);

  const activeReport = REPORT_OPTIONS.find((option) => option.key === reportType)!;

  const handleReset = () => {
    setStartDate(defaultStartDate);
    setEndDate(defaultEndDate);
  };

  const buildPdf = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'pt',
      format: 'a4',
    });

    const periodLabel = `${formatDate(startDate)} - ${formatDate(endDate)}`;
    const generatedAt = formatDate(new Date().toISOString());

    doc.setFontSize(20);
    doc.text(`Foodstocks Admin - ${activeReport.title}`, 40, 42);
    doc.setFontSize(10);
    doc.text(`Period: ${periodLabel}`, 40, 62);
    doc.text(`Generated: ${generatedAt}`, 40, 76);
    doc.text(`Rows: ${previewRows}`, 720, 62, { align: 'right' });

    if (reportType === 'orders') {
      autoTable(doc, {
        startY: 96,
        head: [['Order Number', 'Reseller', 'Date', 'Amount', 'Status']],
        body: filteredOrders.map((order) => [
          order.orderNumber,
          order.resellerNameSnapshot || resellerLookup[order.resellerId]?.companyName || '-',
          formatDate(order.createdAt),
          formatCurrency(order.totalAmount),
          getStatusLabel(order.status),
        ]),
        bodyStyles: { fontSize: 9 },
        headStyles: { fillColor: [22, 28, 45] },
        alternateRowStyles: { fillColor: [248, 250, 252] },
      });
    }

    if (reportType === 'claims') {
      autoTable(doc, {
        startY: 96,
        head: [['Claim Number', 'Order', 'Date', 'Status', 'Note']],
        body: filteredClaims.map((claim) => {
          const order = orders.find((item) => item.id === claim.orderId);
          return [
            claim.claimNumber,
            order?.orderNumber || '-',
            formatDate(claim.submittedAt || claim.createdAt),
            getStatusLabel(claim.status),
            claim.note || '-',
          ];
        }),
        bodyStyles: { fontSize: 9 },
        headStyles: { fillColor: [22, 28, 45] },
        alternateRowStyles: { fillColor: [248, 250, 252] },
      });
    }

    if (reportType === 'refunds') {
      autoTable(doc, {
        startY: 96,
        head: [['Refund ID', 'Order', 'Date', 'Amount', 'Status', 'Method']],
        body: filteredRefunds.map((refund) => {
          const order = orders.find((item) => item.id === refund.orderId);
          return [
            `#${refund.id}`,
            order?.orderNumber || '-',
            formatDate(refund.createdAt),
            formatCurrency(refund.amount),
            getStatusLabel(refund.status),
            getStatusLabel(refund.method),
          ];
        }),
        bodyStyles: { fontSize: 9 },
        headStyles: { fillColor: [22, 28, 45] },
        alternateRowStyles: { fillColor: [248, 250, 252] },
      });
    }

    if (reportType === 'leaderboard') {
      autoTable(doc, {
        startY: 96,
        head: [['Reseller', 'Periods', 'Best Rank', 'Net Revenue', 'Gross Revenue', 'Paid Orders', 'Claims', 'Refund']],
        body: leaderboardRows.map((row) => [
          row.resellerName,
          row.periods.join(', '),
          `#${row.bestRank}`,
          formatCurrency(row.netRevenue),
          formatCurrency(row.grossRevenue),
          String(row.paidOrdersCount),
          String(row.claimCount),
          formatCurrency(row.refundAmount),
        ]),
        bodyStyles: { fontSize: 9 },
        headStyles: { fillColor: [22, 28, 45] },
        alternateRowStyles: { fillColor: [248, 250, 252] },
      });
    }

    return doc;
  };

  const buildCsv = () => {
    if (reportType === 'orders') {
      return {
        filename: `${sanitizeFilename(activeReport.title)}-${startDate}-to-${endDate}.csv`,
        rows: [
          ['Order Number', 'Reseller', 'Date', 'Amount', 'Status'],
          ...filteredOrders.map((order) => [
            order.orderNumber,
            order.resellerNameSnapshot || resellerLookup[order.resellerId]?.companyName || '-',
            formatDate(order.createdAt),
            formatCurrency(order.totalAmount),
            getStatusLabel(order.status),
          ]),
        ],
      };
    }

    if (reportType === 'claims') {
      return {
        filename: `${sanitizeFilename(activeReport.title)}-${startDate}-to-${endDate}.csv`,
        rows: [
          ['Claim Number', 'Order', 'Date', 'Status', 'Note'],
          ...filteredClaims.map((claim) => {
            const order = orders.find((item) => item.id === claim.orderId);
            return [
              claim.claimNumber,
              order?.orderNumber || '-',
              formatDate(claim.submittedAt || claim.createdAt),
              getStatusLabel(claim.status),
              claim.note || '-',
            ];
          }),
        ],
      };
    }

    if (reportType === 'refunds') {
      return {
        filename: `${sanitizeFilename(activeReport.title)}-${startDate}-to-${endDate}.csv`,
        rows: [
          ['Refund ID', 'Order', 'Date', 'Amount', 'Status', 'Method'],
          ...filteredRefunds.map((refund) => {
            const order = orders.find((item) => item.id === refund.orderId);
            return [
              `#${refund.id}`,
              order?.orderNumber || '-',
              formatDate(refund.createdAt),
              formatCurrency(refund.amount),
              getStatusLabel(refund.status),
              getStatusLabel(refund.method),
            ];
          }),
        ],
      };
    }

    return {
      filename: `${sanitizeFilename(activeReport.title)}-${startDate}-to-${endDate}.csv`,
      rows: [
        ['Reseller', 'Periods', 'Best Rank', 'Net Revenue', 'Gross Revenue', 'Paid Orders', 'Claims', 'Refund'],
        ...leaderboardRows.map((row) => [
          row.resellerName,
          row.periods.join(', '),
          `#${row.bestRank}`,
          formatCurrency(row.netRevenue),
          formatCurrency(row.grossRevenue),
          String(row.paidOrdersCount),
          String(row.claimCount),
          formatCurrency(row.refundAmount),
        ]),
      ],
    };
  };

  const handleExportPdf = () => {
    const doc = buildPdf();
    const blobUrl = doc.output('bloburl');
    window.open(blobUrl, '_blank', 'noopener,noreferrer');
  };

  const handleExportCsv = () => {
    const csv = buildCsv();
    const csvContent = csv.rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = csv.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <NoSsr>
      <>
        <PageHeader
          title="Reports"
          subtitle="Pilih report yang ingin diexport. PDF akan dibuka dulu dalam tab baru untuk preview, print, atau save. CSV siap dipakai di Excel."
        />

        <Card sx={{ p: 2.5, mb: 3, borderRadius: 4 }}>
          <Grid container spacing={2}>
            {REPORT_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isActive = option.key === reportType;

              return (
                <Grid key={option.key} size={{ xs: 12, sm: 6, xl: 3 }}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: '100%',
                      borderRadius: 4,
                      borderColor: isActive ? option.accent : 'divider',
                      boxShadow: isActive ? `0 10px 30px ${option.accent}1f` : '0 6px 18px rgba(15, 23, 42, 0.06)',
                    }}
                  >
                    <CardActionArea onClick={() => setReportType(option.key)} sx={{ p: 2.5, height: '100%' }}>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            borderRadius: '18px',
                            display: 'grid',
                            placeItems: 'center',
                            bgcolor: isActive ? option.accent : '#f3f4f6',
                            color: isActive ? '#ffffff' : '#64748b',
                            flexShrink: 0,
                          }}
                        >
                          <Icon className="w-6 h-6" />
                        </Box>
                        <Box>
                          <Typography variant="h6" fontWeight={800} sx={{ fontSize: '1.05rem', color: '#172033' }}>
                            {option.title}
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#60708a', mt: 0.5 }}>
                            {option.subtitle}
                          </Typography>
                        </Box>
                      </Stack>
                    </CardActionArea>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Card>

        <Card sx={{ p: 2.5, mb: 4, borderRadius: 4 }}>
          <Grid container spacing={2} alignItems="end">
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                label="Start Date"
                type="date"
                size="small"
                value={startDate}
                InputLabelProps={{ shrink: true }}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                label="End Date"
                type="date"
                size="small"
                value={endDate}
                InputLabelProps={{ shrink: true }}
                onChange={(event) => setEndDate(event.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button fullWidth variant="outlined" onClick={handleReset} sx={{ height: 42, borderRadius: 3 }}>
                  Reset
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<ArrowDownTrayIcon className="w-4 h-4" />}
                  onClick={handleExportCsv}
                  sx={{
                    height: 42,
                    borderRadius: 3,
                    px: { xs: 1.5, sm: 2, md: 2.25 },
                    fontSize: { xs: '0.8rem', sm: '0.86rem', md: '0.9rem' },
                    fontWeight: 700,
                    letterSpacing: 0,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    '& .MuiButton-startIcon': { mr: 0.75 },
                  }}
                >
                  CSV
                </Button>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<ArrowTopRightOnSquareIcon className="w-4 h-4" />}
                  onClick={handleExportPdf}
                  sx={{
                    height: 42,
                    borderRadius: 3,
                    px: { xs: 1.5, sm: 2, md: 2.25 },
                    fontSize: { xs: '0.8rem', sm: '0.86rem', md: '0.9rem' },
                    fontWeight: 700,
                    letterSpacing: 0,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    '& .MuiButton-startIcon': { mr: 0.75 },
                  }}
                >
                  PDF
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Card>

        <Card sx={{ p: 3, borderRadius: 4 }}>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2}>
              <Box>
                <Typography variant="h5" fontWeight={800} sx={{ color: '#172033' }}>
                  {activeReport.title}
                </Typography>
                <Typography variant="body1" sx={{ color: '#60708a', mt: 1 }}>
                  Periode report: {formatDate(startDate)} - {formatDate(endDate)}
                </Typography>
              </Box>
              <Box
                sx={{
                  minWidth: { md: 220 },
                  p: 2,
                  borderRadius: 3,
                  bgcolor: '#f8fafc',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="caption" sx={{ color: '#60708a' }}>
                  Rows in export
                </Typography>
                <Typography variant="h4" fontWeight={800} sx={{ color: '#172033', lineHeight: 1.1 }}>
                  {previewRows}
                </Typography>
              </Box>
            </Stack>

            <Box
              sx={{
                p: 2.5,
                borderRadius: 3,
                bgcolor: '#fffaf5',
                border: '1px solid',
                borderColor: '#fde7cf',
              }}
            >
              <Typography variant="body1" sx={{ color: '#7c5a2b', fontWeight: 600 }}>
                Export options tersedia untuk PDF dan CSV.
              </Typography>
              <Typography variant="body2" sx={{ color: '#8a6b3c', mt: 1 }}>
                `PDF` akan membuka preview PDF di tab baru. `CSV` akan mengunduh file CSV dengan format yang aman untuk dibuka di Excel.
              </Typography>
            </Box>
          </Stack>
        </Card>
      </>
    </NoSsr>
  );
}




