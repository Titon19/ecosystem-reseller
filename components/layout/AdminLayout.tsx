'use client';

import { useState } from 'react';
import { Box, Toolbar, Container } from '@mui/material';
import AdminSidebar from './AdminSidebar';
import Topbar from './Topbar';

const DRAWER_WIDTH = 280;
const COLLAPSED_WIDTH = 96;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const activeWidth = isCollapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Topbar
        onDrawerToggle={() => setMobileOpen(!mobileOpen)}
        onCollapseToggle={() => setIsCollapsed(!isCollapsed)}
        isCollapsed={isCollapsed}
        drawerWidth={activeWidth}
      />
      <AdminSidebar
        mobileOpen={mobileOpen}
        onDrawerToggle={() => setMobileOpen(!mobileOpen)}
        isCollapsed={isCollapsed}
        drawerWidth={activeWidth}
      />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3 },
          width: { xs: '100%', lg: `calc(100% - ${activeWidth}px)` },
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          transition: (theme) => theme.transitions.create(['width'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
        }}
      >
        <Toolbar />
        <Container maxWidth="xl" sx={{ flexGrow: 1, py: 2 }}>
          {children}
        </Container>
      </Box>
    </Box>
  );
}
