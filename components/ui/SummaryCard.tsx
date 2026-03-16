'use client';

import { Card, Box, Typography, Stack } from '@mui/material';

interface SummaryCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  trend?: {
    value: number;
    isUp: boolean;
  };
  color?: string;
}

export default function SummaryCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  color = 'primary.main' 
}: SummaryCardProps) {
  return (
    <Card sx={{ p: 1.5, height: '100%', position: 'relative', overflow: 'hidden' }}>
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Box 
          sx={{ 
            width: 40, 
            height: 40, 
            borderRadius: '10px', 
            bgcolor: `${color}15`, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: color,
            flexShrink: 0
          }}
        >
          <Icon className="w-5 h-5" />
        </Box>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography 
            variant="caption" 
            color="text.secondary" 
            fontWeight={700} 
            sx={{ 
              textTransform: 'uppercase', 
              letterSpacing: 0.1,
              display: 'block',
              lineHeight: 1.2,
              mb: 0.5,
              opacity: 0.8
            }}
          >
            {title}
          </Typography>
          <Typography 
            variant="h6" 
            fontWeight={900} 
            sx={{ 
              lineHeight: 1,
              wordBreak: 'break-all',
              fontSize: { xs: '1rem', md: '1.05rem', lg: '1.1rem', xl: '1.25rem' },
              color: 'text.primary'
            }}
          >
            {value}
          </Typography>
          {trend && (
            <Box sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
              <Typography 
                variant="caption" 
                fontWeight={600} 
                sx={{ 
                  color: trend.isUp ? 'success.main' : 'error.main',
                  display: 'inline-flex',
                  alignItems: 'center'
                }}
              >
                {trend.isUp ? '+' : '-'}{trend.value}%
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                vs last month
              </Typography>
            </Box>
          )}
        </Box>
      </Stack>
    </Card>
  );
}
