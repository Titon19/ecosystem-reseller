'use client';

import { Alert, AlertTitle, Box, Typography, Stack, Chip } from '@mui/material';
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { Order } from '@/types/schema';

interface ClaimEligibilityBannerProps {
  order: Order;
  isFullyClaimed: boolean;
}

export default function ClaimEligibilityBanner({ order, isFullyClaimed }: ClaimEligibilityBannerProps) {
  const now = new Date();
  const deadline = order.claimDeadlineAt ? new Date(order.claimDeadlineAt) : null;
  const isExpired = deadline ? now > deadline : false;
  const isEligibleStatus = order.status === 'COMPLETED' || order.status === 'DELIVERED';

  // Calculate days remaining
  const daysRemaining = deadline
    ? Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  if (isFullyClaimed) {
    return (
      <Alert
        severity="warning"
        icon={<ExclamationTriangleIcon className="w-5 h-5" />}
        sx={{ borderRadius: 3 }}
      >
        <AlertTitle sx={{ fontWeight: 700 }}>Semua Item Sudah Diklaim</AlertTitle>
        <Typography variant="body2">
          Seluruh item dalam order ini sudah pernah diajukan klaim sebelumnya. Anda tidak dapat mengajukan klaim baru untuk order ini.
        </Typography>
      </Alert>
    );
  }

  if (!isEligibleStatus) {
    return (
      <Alert
        severity="error"
        icon={<XCircleIcon className="w-5 h-5" />}
        sx={{ borderRadius: 3 }}
      >
        <AlertTitle sx={{ fontWeight: 700 }}>Order Tidak Eligible untuk Klaim</AlertTitle>
        <Typography variant="body2">
          Klaim hanya bisa diajukan untuk order dengan status <strong>Completed</strong> atau <strong>Delivered</strong>.
          Status order ini: <Chip label={order.status} size="small" sx={{ ml: 0.5, fontSize: '0.7rem', height: 20 }} />
        </Typography>
      </Alert>
    );
  }

  if (isExpired) {
    return (
      <Alert
        severity="error"
        icon={<ClockIcon className="w-5 h-5" />}
        sx={{ borderRadius: 3 }}
      >
        <AlertTitle sx={{ fontWeight: 700 }}>Batas Waktu Klaim Telah Lewat</AlertTitle>
        <Typography variant="body2">
          Masa pengajuan klaim untuk order ini berakhir pada{' '}
          <strong>{deadline?.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>.
          Silakan hubungi admin jika masih memerlukan bantuan.
        </Typography>
      </Alert>
    );
  }

  return (
    <Alert
      severity="success"
      icon={<CheckCircleIcon className="w-5 h-5" />}
      sx={{ borderRadius: 3 }}
    >
      <AlertTitle sx={{ fontWeight: 700 }}>Order Eligible untuk Klaim</AlertTitle>
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
        <Typography variant="body2">
          Pilih item yang bermasalah di bawah dan lengkapi informasi klaim.
        </Typography>
        {daysRemaining !== null && daysRemaining > 0 && (
          <Chip
            icon={<ClockIcon className="w-3 h-3" />}
            label={`${daysRemaining} hari tersisa`}
            size="small"
            color={daysRemaining <= 3 ? 'warning' : 'default'}
            sx={{ fontSize: '0.7rem', height: 22 }}
          />
        )}
      </Stack>
    </Alert>
  );
}
