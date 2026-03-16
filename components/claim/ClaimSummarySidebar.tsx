'use client';

import {
  Box,
  Card,
  Typography,
  Stack,
  Divider,
  Chip,
  Alert,
} from '@mui/material';
import {
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { STATUS_COLORS, getStatusLabel } from '@/utils/constants';
import { Order, OrderItem, ClaimIssueType } from '@/types/schema';
import { formatCurrency, formatDate } from '@/utils/formatters';

interface ClaimItemSummary {
  orderItemId: number;
  issueType: ClaimIssueType;
  qty: number;
}

interface ClaimSummarySidebarProps {
  order: Order;
  selectedItems: ClaimItemSummary[];
  orderItems: OrderItem[];
}

const ISSUE_TYPE_LABELS: Record<string, string> = {
  WRONG_ITEM: 'Barang Salah',
  DAMAGED_ITEM: 'Barang Rusak',
  SHORT_SHIPMENT: 'Barang Kurang',
  OVER_SHIPMENT: 'Barang Lebih',
  OTHER: 'Lainnya',
};

export default function ClaimSummarySidebar({
  order,
  selectedItems,
  orderItems,
}: ClaimSummarySidebarProps) {
  const totalClaimedItems = selectedItems.length;
  const totalClaimedQty = selectedItems.reduce((sum, item) => sum + (item.qty || 0), 0);

  // Estimate claim value
  const totalClaimValue = selectedItems.reduce((sum, claimItem) => {
    const orderItem = orderItems.find(oi => oi.id === claimItem.orderItemId);
    if (!orderItem) return sum;
    return sum + (orderItem.finalUnitPriceSnapshot * (claimItem.qty || 0));
  }, 0);

  return (
    <Stack spacing={3} sx={{ position: { md: 'sticky' }, top: { md: 88 } }}>
      {/* Order Info Card */}
      <Card sx={{ p: 2.5 }}>
        <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>
          Referensi Order
        </Typography>
        <Typography variant="h6" fontWeight={700} sx={{ mt: 0.5 }}>
          {order.orderNumber}
        </Typography>

        <Divider sx={{ my: 1.5 }} />

        <Stack spacing={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="caption" color="text.secondary">Tanggal Order</Typography>
            <Typography variant="caption" fontWeight={600}>{formatDate(order.createdAt)}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="caption" color="text.secondary">Total Order</Typography>
            <Typography variant="caption" fontWeight={600}>{formatCurrency(order.totalAmount)}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="caption" color="text.secondary">Jumlah Item</Typography>
            <Typography variant="caption" fontWeight={600}>{order.items?.length || 0} item</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="caption" color="text.secondary">Status</Typography>
            <Chip label={getStatusLabel(order.status)} size="small" color={STATUS_COLORS[order.status] || 'default'} sx={{ fontSize: '0.65rem', height: 20 }} />
          </Box>
        </Stack>
      </Card>

      {/* Claim Summary Card */}
      <Card sx={{ p: 2.5 }}>
        <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>
          Ringkasan Klaim
        </Typography>

        <Divider sx={{ my: 1.5 }} />

        {totalClaimedItems === 0 ? (
          <Typography variant="body2" color="text.disabled" sx={{ py: 2, textAlign: 'center' }}>
            Belum ada item dipilih
          </Typography>
        ) : (
          <Stack spacing={1.5}>
            {selectedItems.map((claimItem) => {
              const orderItem = orderItems.find(oi => oi.id === claimItem.orderItemId);
              if (!orderItem) return null;
              return (
                <Box key={claimItem.orderItemId}>
                  <Typography variant="caption" fontWeight={600} noWrap sx={{ display: 'block' }}>
                    {orderItem.nameSnapshot}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="caption" color="text.secondary">
                      {claimItem.qty || 0}x
                    </Typography>
                    {claimItem.issueType && (
                      <Chip
                        label={ISSUE_TYPE_LABELS[claimItem.issueType] || claimItem.issueType}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.6rem', height: 18 }}
                      />
                    )}
                  </Stack>
                </Box>
              );
            })}

            <Divider />

            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">Item diklaim</Typography>
              <Typography variant="body2" fontWeight={700}>{totalClaimedItems} item</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">Total qty diklaim</Typography>
              <Typography variant="body2" fontWeight={700}>{totalClaimedQty} pcs</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">Estimasi nilai</Typography>
              <Typography variant="body2" fontWeight={700} color="primary.main">
                {formatCurrency(totalClaimValue)}
              </Typography>
            </Box>
          </Stack>
        )}
      </Card>

      {/* Admin Review Info */}
      <Alert
        severity="info"
        icon={<ShieldCheckIcon className="w-5 h-5" />}
        sx={{ borderRadius: 3, '& .MuiAlert-message': { fontSize: '0.8rem' } }}
      >
        <Typography variant="caption" fontWeight={600} sx={{ display: 'block', mb: 0.5 }}>
          Proses Review Manual
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Setelah diajukan, klaim akan direview oleh tim kami dalam 1-2 hari kerja.
          Anda akan dihubungi via WhatsApp untuk tindak lanjut.
        </Typography>
      </Alert>
    </Stack>
  );
}
