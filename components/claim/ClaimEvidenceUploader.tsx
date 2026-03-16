'use client';

import { Box, Typography, Stack, IconButton, ImageList, ImageListItem } from '@mui/material';
import { PhotoIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useFormContext, Controller } from 'react-hook-form';
import { useRef, useCallback } from 'react';

interface ClaimEvidenceUploaderProps {
  fieldName: string;
  error?: string;
}

export default function ClaimEvidenceUploader({ fieldName, error }: ClaimEvidenceUploaderProps) {
  const { control } = useFormContext();
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <Controller
      name={fieldName}
      control={control}
      render={({ field }) => {
        const files: string[] = field.value || [];

        const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
          const selectedFiles = e.target.files;
          if (!selectedFiles) return;

          const newFiles: string[] = [...files];

          Array.from(selectedFiles).forEach((file) => {
            if (newFiles.length >= 5) return;
            // Create object URL for preview (mock - in real app would upload to server)
            const url = URL.createObjectURL(file);
            newFiles.push(url);
          });

          field.onChange(newFiles);
          // Reset input
          if (fileInputRef.current) fileInputRef.current.value = '';
        };

        const handleRemove = (index: number) => {
          const updated = files.filter((_: string, i: number) => i !== index);
          field.onChange(updated);
        };

        return (
          <Box>
            <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ mb: 1, display: 'block' }}>
              Bukti Foto / Screenshot
            </Typography>

            {/* Upload Area */}
            <Box
              onClick={() => fileInputRef.current?.click()}
              sx={{
                border: '2px dashed',
                borderColor: error ? 'error.main' : 'divider',
                borderRadius: 2,
                p: 3,
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s',
                bgcolor: 'background.paper',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'primary.main' + '05',
                },
              }}
            >
              <PhotoIcon className="w-8 h-8 mx-auto mb-1" style={{ color: '#94a3b8' }} />
              <Typography variant="body2" color="text.secondary">
                Klik untuk upload foto bukti
              </Typography>
              <Typography variant="caption" color="text.disabled">
                JPG, PNG (maks 5 foto, maks 5MB per file)
              </Typography>
            </Box>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              hidden
              onChange={handleFileSelect}
            />

            {error && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                {error}
              </Typography>
            )}

            {/* Preview Grid */}
            {files.length > 0 && (
              <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: 'wrap', gap: 1 }}>
                {files.map((url: string, idx: number) => (
                  <Box
                    key={idx}
                    sx={{
                      position: 'relative',
                      width: 72,
                      height: 72,
                      borderRadius: 1.5,
                      overflow: 'hidden',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Box
                      component="img"
                      src={url}
                      alt={`Evidence ${idx + 1}`}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                    <IconButton
                      size="small"
                      onClick={() => handleRemove(idx)}
                      sx={{
                        position: 'absolute',
                        top: 2,
                        right: 2,
                        bgcolor: 'rgba(0,0,0,0.6)',
                        color: 'white',
                        p: 0.25,
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
                      }}
                    >
                      <XMarkIcon className="w-3 h-3" />
                    </IconButton>
                  </Box>
                ))}
              </Stack>
            )}

            <Typography variant="caption" color="text.disabled" sx={{ mt: 0.5, display: 'block' }}>
              {files.length}/5 foto terupload
            </Typography>
          </Box>
        );
      }}
    />
  );
}
