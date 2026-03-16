'use client';

import { Suspense } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Box, 
  Button, 
  Card, 
  Container, 
  Typography, 
  Stack, 
  Link as MuiLink,
  Alert
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FormTextField from '@/components/ui/FormTextField';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';
import { setCredentials } from '@/store/slices/authSlice';
import { useDispatch } from 'react-redux';
import { storage, AUTH_KEY } from '@/utils/storage';
import { AccountType } from '@/types/schema';

const loginSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const methods = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'reseller@demo.com',
      password: 'password123',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    setError(null);
    
    // Mock Auth Logic
    setTimeout(() => {
      if (data.email === 'reseller@demo.com' && data.password === 'password123') {
        const mockAuth = {
          user: {
            id: 1,
            name: 'Budi Santoso',
            email: 'reseller@demo.com',
            accountType: AccountType.RESELLER,
          },
          token: 'mock-jwt-token',
        };
        
        storage.set(AUTH_KEY, mockAuth);
        dispatch(setCredentials(mockAuth));
        router.push('/dashboard');
      } else {
        setError('Email atau password salah. Coba: reseller@demo.com / password123');
        setLoading(false);
      }
    }, 1000);
  };

  return (
    <Box 
      sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        bgcolor: 'background.default' 
      }}
    >
      <Container maxWidth="sm">
        <Stack spacing={4} alignItems="center">
          <Box 
            component="img"
            src="/logo.png"
            alt="Foodstocks"
            sx={{
              width: 64, 
              height: 42, 
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '2rem',
              fontWeight: 'bold'
            }}
          />
          {/* <Box
                    component="img"
                    src="/logo.png"
                    alt="Foodstocks"
                    sx={{ width: 42, height: 42, objectFit: 'contain', flexShrink: 0 }}
                  />
                  <Box>
                    <Typography variant="h6" fontWeight="800" color="primary.main" noWrap sx={{ letterSpacing: -0.5, lineHeight: 1.2 }}>
                      Foodstocks
                    </Typography>
                    <Typography variant="caption" color="text.disabled" noWrap sx={{ fontSize: '0.65rem', letterSpacing: 0.5 }}>
                      Admin Panel
                    </Typography>
                  </Box>
                </Box> */}
          
          
          <Box textAlign="center">
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Welcome Back
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Login to access your reseller dashboard
            </Typography>
          </Box>

          <Card sx={{ p: 4, width: '100%' }}>
            <FormProvider {...methods}>
              <form onSubmit={methods.handleSubmit(onSubmit)}>
                <Stack spacing={3}>
                  {error && <Alert severity="error">{error}</Alert>}
                  
                  <FormTextField 
                    name="email" 
                    label="Email Address" 
                    placeholder="example@mail.com"
                  />
                  
                  <FormTextField 
                    name="password" 
                    label="Password" 
                    type="password"
                    placeholder="••••••••"
                  />

                  <Button 
                    type="submit" 
                    variant="contained" 
                    size="large" 
                    fullWidth
                    disabled={loading}
                    sx={{ py: 1.5, fontSize: '1rem' }}
                  >
                    {loading ? 'Logging in...' : 'Login'}
                  </Button>
                </Stack>
              </form>
            </FormProvider>
          </Card>

          <Typography variant="body2" color="text.secondary">
            Don&apos;t have an account?{' '}
            <MuiLink component={Link} href="/register" fontWeight={600} underline="hover">
              Register here
            </MuiLink>
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
