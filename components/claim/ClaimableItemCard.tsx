'use client';

import {
  Box,
  Card,
  Typography,
  Stack,
  Checkbox,
  Chip,
  Collapse,
  Grid,
  MenuItem,
  IconButton,
  Divider,
  TextField,
} from '@mui/material';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  TrashIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { OrderItem, ClaimIssueType } from '@/types/schema';
import { formatCurrency } from '@/utils/formatters';
import { useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import ClaimEvidenceUploader from './ClaimEvidenceUploader';

interface ClaimableItemCardProps {
  item: OrderItem;
  index: number;
  isSelected: boolean;
  onToggle: (itemId: number) => void;
  onRemove: (itemId: number) => void;
  previousClaimedQty?: number;
}

const ISSUE_TYPE_LABELS: Record<string, string> = {
  WRONG_ITEM: 'Barang Salah',
  DAMAGED_ITEM: 'Barang Rusak',
  SHORT_SHIPMENT: 'Barang Kurang',
  OVER_SHIPMENT: 'Barang Lebih',
  OTHER: 'Lainnya',
};

const RESOLUTION_LABELS: Record<string, string> = {
  REFUND_ONLY: 'Refund Saja',
  RETURN_AND_REFUND: 'Retur & Refund',
  RESHIP_ONLY: 'Kirim Ulang',
  RETURN_AND_RESHIP: 'Retur & Kirim Ulang',
  ADJUSTMENT_ONLY: 'Penyesuaian Saja',
};

export default function ClaimableItemCard({
  item,
  index,
  isSelected,
  onToggle,
  onRemove,
  previousClaimedQty = 0,
}: ClaimableItemCardProps) {
  const [expanded, setExpanded] = useState(isSelected);
  const { control, formState: { errors } } = useFormContext();
  const maxClaimQty = item.qty - previousClaimedQty;
  const fieldPrefix = `items.${index}`;

  // Get nested errors
  const itemErrors = (errors?.items as Record<string, any>)?.[index] as Record<string, any> | undefined;

  const handleToggle = () => {
    onToggle(item.id);
    if (!isSelected) {
      setExpanded(true);
    }
  };

  return (
    <Card
      sx={{
        border: '1px solid',
        borderColor: isSelected ? 'primary.main' : 'divider',
        borderRadius: 3,
        overflow: 'hidden',
        transition: 'border-color 0.2s',
        bgcolor: isSelected ? 'primary.main' + '03' : 'background.paper',
      }}
    >
      {/* Item Header - Always Visible */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1.5,
          cursor: 'pointer',
          '&:hover': { bgcolor: 'action.hover' },
        }}
        onClick={handleToggle}
      >
        <Checkbox
          checked={isSelected}
          onChange={handleToggle}
          onClick={(e) => e.stopPropagation()}
          size="small"
          sx={{ mt: -0.5 }}
        />

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography variant="subtitle2" fontWeight={700} noWrap>
              {item.nameSnapshot}
            </Typography>
            {previousClaimedQty > 0 && (
              <Chip
                icon={<ExclamationTriangleIcon className="w-3 h-3" />}
                label={`${previousClaimedQty} sudah diklaim`}
                size="small"
                color="warning"
                sx={{ fontSize: '0.65rem', height: 20 }}
              />
            )}
          </Stack>

          <Stack direction="row" spacing={2} sx={{ mt: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              SKU: {item.skuSnapshot}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Qty Beli: <strong>{item.qty}</strong>
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Bisa diklaim: <strong>{maxClaimQty}</strong>
            </Typography>
            <Typography variant="caption" color="text.secondary">
              @ {formatCurrency(item.finalUnitPriceSnapshot)}
            </Typography>
          </Stack>
        </Box>

        {isSelected && (
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
          >
            {expanded ? (
              <ChevronUpIcon className="w-4 h-4" />
            ) : (
              <ChevronDownIcon className="w-4 h-4" />
            )}
          </IconButton>
        )}
      </Box>

      {/* Expanded Detail Form */}
      <Collapse in={isSelected && expanded}>
        <Divider />
        <Box sx={{ p: 2.5, bgcolor: 'background.default' }}>
          <Grid container spacing={2.5}>
            {/* Issue Type */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name={`${fieldPrefix}.issueType`}
                control={control}
                render={({ field: { value, ...field } }) => (
                  <TextField
                    {...field}
                    value={value ?? ''}
                    select
                    fullWidth
                    label="Jenis Masalah *"
                    size="small"
                    error={!!itemErrors?.issueType}
                    helperText={itemErrors?.issueType?.message as string}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  >
                    {Object.values(ClaimIssueType).map((t) => (
                      <MenuItem key={t} value={t}>
                        {ISSUE_TYPE_LABELS[t] || t}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>

            {/* Claim Qty */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name={`${fieldPrefix}.qty`}
                control={control}
                render={({ field: { value, onChange, ...field } }) => (
                  <TextField
                    {...field}
                    value={value ?? ''}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 0;
                      onChange(Math.min(Math.max(val, 1), maxClaimQty));
                    }}
                    type="number"
                    fullWidth
                    label="Jumlah Diklaim *"
                    size="small"
                    inputProps={{ min: 1, max: maxClaimQty }}
                    error={!!itemErrors?.qty}
                    helperText={
                      itemErrors?.qty?.message as string ||
                      `Maksimal ${maxClaimQty} dari ${item.qty} item`
                    }
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                )}
              />
            </Grid>

            {/* Preferred Resolution */}
            <Grid size={{ xs: 12 }}>
              <Controller
                name={`${fieldPrefix}.requestedResolution`}
                control={control}
                render={({ field: { value, ...field } }) => (
                  <TextField
                    {...field}
                    value={value ?? ''}
                    select
                    fullWidth
                    label="Preferensi Penyelesaian"
                    size="small"
                    helperText="Ini hanya preferensi Anda. Keputusan akhir ditentukan oleh admin setelah review."
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  >
                    {Object.entries(RESOLUTION_LABELS).map(([value, label]) => (
                      <MenuItem key={value} value={value}>
                        {label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>

            {/* Note */}
            <Grid size={{ xs: 12 }}>
              <Controller
                name={`${fieldPrefix}.note`}
                control={control}
                render={({ field: { value, ...field } }) => (
                  <TextField
                    {...field}
                    value={value ?? ''}
                    fullWidth
                    multiline
                    rows={2}
                    label="Catatan untuk Item Ini"
                    placeholder="Jelaskan kondisi item, contoh: kemasan penyok, isi tidak sesuai, dsb."
                    size="small"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                )}
              />
            </Grid>

            {/* Evidence Upload */}
            <Grid size={{ xs: 12 }}>
              <ClaimEvidenceUploader
                fieldName={`${fieldPrefix}.evidence`}
                error={itemErrors?.evidence?.message as string}
              />
            </Grid>
          </Grid>

          {/* Remove Item */}
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Typography
              variant="caption"
              color="error"
              sx={{
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                '&:hover': { textDecoration: 'underline' },
              }}
              onClick={() => onRemove(item.id)}
            >
              <TrashIcon className="w-3.5 h-3.5" />
              Hapus item dari klaim
            </Typography>
          </Box>
        </Box>
      </Collapse>
    </Card>
  );
}
