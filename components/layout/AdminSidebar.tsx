'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import {
  HomeIcon,
  ClipboardDocumentListIcon,
  CreditCardIcon,
  DocumentChartBarIcon,
  TruckIcon,
  ExclamationTriangleIcon,
  BanknotesIcon,
  UserGroupIcon,
  ShoppingBagIcon,
  Squares2X2Icon,
  TrophyIcon,
  StarIcon,
  UserIcon,
  ArrowRightStartOnRectangleIcon,
} from '@heroicons/react/24/outline';
import { storage, AUTH_KEY } from '@/utils/storage';

const MENU_ITEMS = [
  { text: 'Dashboard', icon: HomeIcon, path: '/admin/dashboard' },
  { divider: true, label: 'Operations' },
  { text: 'Orders', icon: ClipboardDocumentListIcon, path: '/admin/orders' },
  { text: 'Payments', icon: CreditCardIcon, path: '/admin/payments' },
  { text: 'Shipments', icon: TruckIcon, path: '/admin/shipments' },
  { text: 'Claims', icon: ExclamationTriangleIcon, path: '/admin/claims' },
  { text: 'Refunds', icon: BanknotesIcon, path: '/admin/refunds' },
  { text: 'Reports', icon: DocumentChartBarIcon, path: '/admin/reports' },
  { divider: true, label: 'Management' },
  { text: 'Resellers', icon: UserGroupIcon, path: '/admin/resellers' },
  { text: 'Categories', icon: Squares2X2Icon, path: '/admin/categories' },
  { text: 'Catalog', icon: ShoppingBagIcon, path: '/admin/catalog' },
  { text: 'Tiers', icon: StarIcon, path: '/admin/tiers' },
  { text: 'Leaderboard', icon: TrophyIcon, path: '/admin/leaderboard' },
  { divider: true, label: 'Account' },
  { text: 'Profile', icon: UserIcon, path: '/admin/profile' },
];

interface AdminSidebarProps {
  mobileOpen: boolean;
  onDrawerToggle: () => void;
  isCollapsed: boolean;
  drawerWidth: number;
}

export default function AdminSidebar({ mobileOpen, onDrawerToggle, isCollapsed, drawerWidth }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const collapsedItemWidth = 56;
  const collapsedItemHeight = 50;

  const handleLogout = () => {
    storage.remove(AUTH_KEY);
    router.push('/login');
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{
        py: 2,
        px: isCollapsed ? 1.5 : 3,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        justifyContent: isCollapsed ? 'center' : 'flex-start',
        borderBottom: '1px solid',
        borderColor: 'divider',
        mb: 1,
      }}>
        <Box
          component="img"
          src="/logo.png"
          alt="Foodstocks"
          sx={{
            width: isCollapsed ? 36 : 42,
            height: isCollapsed ? 36 : 42,
            objectFit: 'contain',
            flexShrink: 0,
          }}
        />
        {!isCollapsed && (
          <Box>
            <Typography variant="h6" fontWeight="800" color="primary.main" noWrap sx={{ letterSpacing: -0.5, lineHeight: 1.2 }}>
              Foodstocks
            </Typography>
            <Typography variant="caption" color="text.disabled" noWrap sx={{ fontSize: '0.65rem', letterSpacing: 0.5 }}>
              Admin Panel
            </Typography>
          </Box>
        )}
      </Box>

      <List sx={{ px: 2, flex: 1 }}>
        {MENU_ITEMS.map((item, index) => {
          if ('divider' in item && item.divider) {
            return (
              <Box key={`div-${index}`} sx={{ mt: index === 0 ? 0 : 1.5, mb: 0.5, px: 1 }}>
                {!isCollapsed && (
                  <Typography variant="caption" color="text.disabled" fontWeight={700} sx={{ fontSize: '0.6rem', letterSpacing: 1, textTransform: 'uppercase' }}>
                    {item.label}
                  </Typography>
                )}
              </Box>
            );
          }

          const menuItem = item as { text: string; icon: React.ElementType; path: string };
          const isActive = pathname === menuItem.path || pathname.startsWith(menuItem.path + '/');
          const Icon = menuItem.icon;

          return (
            <ListItem key={menuItem.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => router.push(menuItem.path)}
                selected={isActive}
                sx={{
                  borderRadius: 1.5,
                  height: isCollapsed ? collapsedItemHeight : 44,
                  minHeight: isCollapsed ? collapsedItemHeight : 44,
                  width: isCollapsed ? collapsedItemWidth : 'auto',
                  justifyContent: isCollapsed ? 'center' : 'flex-start',
                  mx: isCollapsed ? 'auto' : 0,
                  px: isCollapsed ? 0 : 2,
                  '&.Mui-selected': {
                    bgcolor: 'primary.main',
                    color: 'white',
                    '&:hover': { bgcolor: 'primary.dark' },
                    '& .MuiListItemIcon-root': { color: 'white' },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: isCollapsed ? 0 : 36, justifyContent: 'center', color: isActive ? 'white' : 'text.secondary' }}>
                  <Icon className="w-5 h-5" />
                </ListItemIcon>
                {!isCollapsed && (
                  <ListItemText
                    primary={menuItem.text}
                    primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: isActive ? 700 : 500 }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Box sx={{ px: 2, pb: 2 }}>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: 1.5,
            color: 'error.main',
            height: isCollapsed ? collapsedItemHeight : 44,
            minHeight: isCollapsed ? collapsedItemHeight : 44,
            width: isCollapsed ? collapsedItemWidth : 'auto',
            justifyContent: isCollapsed ? 'center' : 'flex-start',
            mx: isCollapsed ? 'auto' : 0,
            px: isCollapsed ? 0 : 2,
          }}
        >
          <ListItemIcon sx={{ minWidth: isCollapsed ? 0 : 36, justifyContent: 'center', color: 'error.main' }}>
            <ArrowRightStartOnRectangleIcon className="w-5 h-5" />
          </ListItemIcon>
          {!isCollapsed && (
            <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: 500 }} />
          )}
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{
        width: { lg: drawerWidth },
        flexShrink: { lg: 0 },
        transition: (theme) => theme.transitions.create(['width'], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
      }}
    >
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{ keepMounted: true, disableScrollLock: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
      >
        {drawerContent}
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            borderRight: '1px solid',
            borderColor: 'divider',
            transition: (theme) => theme.transitions.create(['width'], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
            overflowX: 'hidden',
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}
