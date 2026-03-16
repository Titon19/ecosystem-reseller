'use client';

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
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FormTextField from '@/components/ui/FormTextField';
import { useState } from 'react';

const registerSchema = z.object({
  fullName: z.string().min(3, 'Nama lengkap minimal 3 karakter'),
  email: z.string().email('Email tidak valid'),
  phone: z.string().min(10, 'Nomor handphone tidak valid'),
  companyName: z.string().min(3, 'Nama perusahaan/toko minimal 3 karakter'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Password tidak cocok",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const methods = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setLoading(true);
    // Mock Register Logic
    setTimeout(() => {
      console.log('Registered:', data);
      router.push('/login?registered=true');
    }, 1500);
  };

  return (
    <Box 
      sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        bgcolor: 'background.default',
        py: 8
      }}
    >
      <Container maxWidth="sm">
        <Stack spacing={4} alignItems="center">
          <Box 
            sx={{ 
              width: 64, 
              height: 64, 
              bgcolor: 'primary.main', 
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '2rem',
              fontWeight: 'bold'
            }}
          >
            E
          </Box>
          
          <Box textAlign="center">
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Join as Reseller
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Start your journey with Ecostocks ecosystem
            </Typography>
          </Box>

          <Card sx={{ p: 4, width: '100%' }}>
            <FormProvider {...methods}>
              <form onSubmit={methods.handleSubmit(onSubmit)}>
                <Stack spacing={2.5}>
                  <FormTextField name="fullName" label="Full Name" placeholder="John Doe" />
                  <FormTextField name="email" label="Email Address" placeholder="john@example.com" />
                  <FormTextField name="phone" label="Phone Number" placeholder="0812345678" />
                  <FormTextField name="companyName" label="Store / Company Name" placeholder="My Eco Store" />
                  <FormTextField name="password" label="Password" type="password" placeholder="••••••••" />
                  <FormTextField name="confirmPassword" label="Confirm Password" type="password" placeholder="••••••••" />

                  <Button 
                    type="submit" 
                    variant="contained" 
                    size="large" 
                    fullWidth
                    disabled={loading}
                    sx={{ mt: 2, py: 1.5, fontSize: '1rem' }}
                  >
                    {loading ? 'Creating Account...' : 'Register Now'}
                  </Button>
                </Stack>
              </form>
            </FormProvider>
          </Card>

          <Typography variant="body2" color="text.secondary">
            Already have an account?{' '}
            <MuiLink component={Link} href="/login" fontWeight={600} underline="hover">
              Login here
            </MuiLink>
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
