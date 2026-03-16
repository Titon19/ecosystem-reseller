'use client';

import { 
  AppBar, 
  Box, 
  IconButton, 
  Toolbar, 
  Typography, 
  Avatar, 
  Badge,
  Stack
} from '@mui/material';
import { 
  Bars3Icon, 
  BellIcon, 
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';

interface TopbarProps {
  onDrawerToggle: () => void;
  onCollapseToggle: () => void;
  isCollapsed: boolean;
  drawerWidth: number;
}

export default function Topbar({ onDrawerToggle, onCollapseToggle, isCollapsed: _isCollapsed, drawerWidth }: TopbarProps) {
  void _isCollapsed;

  return (
    <AppBar
      position="fixed"
      sx={{
        width: { lg: `calc(100% - ${drawerWidth}px)` },
        left: 'auto',
        right: 0,
        bgcolor: 'background.paper',
        color: 'text.primary',
        boxShadow: 'none',
        borderBottom: '1px solid',
        borderColor: 'divider',
        transition: (theme) => theme.transitions.create(['width', 'margin'], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={onDrawerToggle}
          sx={{ mr: 2, display: { lg: 'none' } }}
        >
          <Bars3Icon className="w-6 h-6" />
        </IconButton>

        <IconButton
          color="inherit"
          onClick={onCollapseToggle}
          sx={{ display: { xs: 'none', lg: 'inline-flex' }, mr: 2 }}
        >
          <Bars3Icon className="w-6 h-6" />
        </IconButton>

     

        <Stack direction="row" spacing={1} alignItems="center">
          <IconButton color="inherit">
            <MagnifyingGlassIcon className="w-5 h-5" />
          </IconButton>
          
          <IconButton color="inherit">
            <Badge badgeContent={4} color="error">
              <BellIcon className="w-5 h-5" />
            </Badge>
          </IconButton>

          <Box sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
            <Box sx={{ mr: 1, textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="body2" fontWeight={600}>
                Toko Maju Jaya
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Gold Tier
              </Typography>
            </Box>
            <Avatar 
              sx={{ 
                width: 36, 
                height: 36, 
                bgcolor: 'primary.main',
                fontSize: '0.875rem'
              }}
            >
              TM
            </Avatar>
          </Box>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
