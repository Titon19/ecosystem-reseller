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
  ShoppingBagIcon,
  ShoppingCartIcon,
  ClipboardDocumentListIcon,
  CreditCardIcon,
  TruckIcon,
  ExclamationTriangleIcon,
  TrophyIcon,
  StarIcon,
  BanknotesIcon,
  MapPinIcon,
  UserIcon,
  ArrowLeftOnRectangleIcon,
} from '@heroicons/react/24/outline';

const DRAWER_WIDTH = 280;

const MENU_ITEMS = [
  { text: 'Dashboard', icon: HomeIcon, path: '/dashboard' },
  { text: 'Catalog', icon: ShoppingBagIcon, path: '/catalog' },
  { text: 'Cart', icon: ShoppingCartIcon, path: '/cart' },
  { text: 'Orders', icon: ClipboardDocumentListIcon, path: '/orders' },
  { text: 'Payments', icon: CreditCardIcon, path: '/payments' },
  { text: 'Shipments', icon: TruckIcon, path: '/shipments' },
  { text: 'Claims', icon: ExclamationTriangleIcon, path: '/claims' },
  { text: 'Leaderboard', icon: TrophyIcon, path: '/leaderboard' },
  { text: 'Tier', icon: StarIcon, path: '/tier' },
  { text: 'Refunds', icon: BanknotesIcon, path: '/refunds' },
  { text: 'Addresses', icon: MapPinIcon, path: '/addresses' },
  { text: 'Profile', icon: UserIcon, path: '/profile' },
];

interface SidebarProps {
  mobileOpen: boolean;
  onDrawerToggle: () => void;
  isCollapsed: boolean;
  drawerWidth: number;
}

export default function Sidebar({ mobileOpen, onDrawerToggle, isCollapsed, drawerWidth }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const collapsedItemWidth = 56;
  const collapsedItemHeight = 50;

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
        mb: 1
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
              Ecosystem Reseller
            </Typography>
          </Box>
        )}
      </Box>

      <List sx={{ px: 2, flex: 1 }}>
        {MENU_ITEMS.map((item) => {
          const isActive = pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => router.push(item.path)}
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
                    '&:hover': {
                      bgcolor: 'primary.dark',
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'white',
                    },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: isCollapsed ? 0 : 36, justifyContent: 'center', color: isActive ? 'white' : 'text.secondary' }}>
                  <item.icon className="w-5 h-5" />
                </ListItemIcon>
                {!isCollapsed && (
                  <ListItemText
                    primary={item.text}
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
          onClick={() => {
            router.push('/login');
          }}
        >
          <ListItemIcon sx={{ minWidth: isCollapsed ? 0 : 36, color: 'error.main', justifyContent: 'center' }}>
            <ArrowLeftOnRectangleIcon className="w-5 h-5" />
          </ListItemIcon>
          {!isCollapsed && (
            <ListItemText
              primary="Logout"
              primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: 500 }}
            />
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
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{ keepMounted: true, disableScrollLock: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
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
