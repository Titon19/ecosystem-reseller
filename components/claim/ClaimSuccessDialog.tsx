'use client';

import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  Stack,
  Divider,
  Chip,
} from '@mui/material';
import {
  CheckCircleIcon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';

interface ClaimSuccessDialogProps {
  open: boolean;
  claimNumber: string;
  orderNumber: string;
  itemCount: number;
  onGoToClaims: () => void;
  onContactWhatsApp: () => void;
}

export default function ClaimSuccessDialog({
  open,
  claimNumber,
  orderNumber,
  itemCount,
  onGoToClaims,
  onContactWhatsApp,
}: ClaimSuccessDialogProps) {
  return (
    <Dialog
      open={open}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
    >
      <DialogContent sx={{ textAlign: 'center', py: 4 }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            bgcolor: 'success.main' + '15',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <CheckCircleIcon className="w-8 h-8" style={{ color: '#10b981' }} />
        </Box>

        <Typography variant="h6" fontWeight={700} gutterBottom>
          Klaim Berhasil Diajukan
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Pengajuan klaim Anda telah kami terima dan akan segera direview oleh tim kami.
        </Typography>

        <Box
          sx={{
            bgcolor: 'background.default',
            borderRadius: 2,
            p: 2,
            mb: 3,
          }}
        >
          <Stack spacing={1}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="caption" color="text.secondary">No. Klaim</Typography>
              <Typography variant="caption" fontWeight={700}>{claimNumber}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="caption" color="text.secondary">Order</Typography>
              <Typography variant="caption" fontWeight={600}>{orderNumber}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="caption" color="text.secondary">Item Diklaim</Typography>
              <Typography variant="caption" fontWeight={600}>{itemCount} item</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="caption" color="text.secondary">Status</Typography>
              <Chip label="SUBMITTED" size="small" color="info" sx={{ fontSize: '0.65rem', height: 20 }} />
            </Box>
          </Stack>
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 3 }}>
          Tim kami akan menghubungi Anda dalam 1-2 hari kerja melalui WhatsApp untuk proses selanjutnya.
        </Typography>

        <Divider sx={{ mb: 3 }} />

        <Stack spacing={1.5}>
          <Button
            variant="contained"
            fullWidth
            startIcon={<ChatBubbleLeftRightIcon className="w-4 h-4" />}
            onClick={onContactWhatsApp}
            sx={{ py: 1.2, borderRadius: 2 }}
            color="success"
          >
            Hubungi CS via WhatsApp
          </Button>
          <Button
            variant="outlined"
            fullWidth
            startIcon={<DocumentTextIcon className="w-4 h-4" />}
            onClick={onGoToClaims}
            sx={{ py: 1.2, borderRadius: 2 }}
          >
            Lihat Daftar Klaim
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
