'use client';

import { Box, Typography, Breadcrumbs, Link, Stack } from '@mui/material';
import { ChevronRightIcon } from '@heroicons/react/20/solid';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  action?: React.ReactNode;
}

export default function PageHeader({ 
  title, 
  subtitle, 
  breadcrumbs, 
  action 
}: PageHeaderProps) {
  return (
    <Box sx={{ mb: 4 }}>
      {breadcrumbs && (
        <Breadcrumbs 
          separator={<ChevronRightIcon className="w-4 h-4 text-slate-400" />}
          sx={{ mb: 1 }}
        >
          {breadcrumbs.map((item, index) => (
            <Link
              key={item.label}
              underline="hover"
              color={index === breadcrumbs.length - 1 ? 'text.primary' : 'inherit'}
              href={item.path || '#'}
              sx={{ display: 'flex', alignItems: 'center', fontSize: '0.875rem' }}
            >
              {item.label}
            </Link>
          ))}
        </Breadcrumbs>
      )}
      
      <Stack 
        direction={{ xs: 'column', sm: 'row' }} 
        justifyContent="space-between" 
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
      >
        <Box>
          <Typography variant="h4" fontWeight={700} color="text.primary">
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        {action && (
          <Box sx={{ width: { xs: '100%', sm: 'auto' } }}>
            {action}
          </Box>
        )}
      </Stack>
    </Box>
  );
}
