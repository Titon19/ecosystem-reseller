'use client';

import { Suspense, useMemo, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Box,
  Grid,
  Typography,
  Card,
  Button,
  Stack,
  Divider,
  Alert,
  CircularProgress,
  TextField,
  Skeleton,
} from '@mui/material';
import {
  DocumentTextIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import ClaimEligibilityBanner from '@/components/claim/ClaimEligibilityBanner';
import ClaimableItemCard from '@/components/claim/ClaimableItemCard';
import ClaimSummarySidebar from '@/components/claim/ClaimSummarySidebar';
import ClaimSuccessDialog from '@/components/claim/ClaimSuccessDialog';
import { storage } from '@/utils/storage';
import { ORDERS_KEY, CLAIMS_KEY } from '@/utils/seed';
import {
  Order,
  Claim,
  ClaimItem,
  ClaimIssueType,
  ClaimStatus,
  ClaimResolution,
  OrderItem,
} from '@/types/schema';
import { useForm, FormProvider, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

// --- Zod Schema ---

const claimIssueValues = Object.values(ClaimIssueType) as [ClaimIssueType, ...ClaimIssueType[]];
const claimResolutionValues = Object.values(ClaimResolution) as [ClaimResolution, ...ClaimResolution[]];

const claimItemSchema = z.object({
  orderItemId: z.number(),
  issueType: z.enum(claimIssueValues, { message: 'Pilih jenis masalah' }),
  qty: z.number().min(1, 'Minimal 1 item'),
  requestedResolution: z.enum(claimResolutionValues).optional(),
  note: z.string().optional(),
  evidence: z.array(z.string()).optional(),
});

const claimFormSchema = z.object({
  items: z.array(claimItemSchema).min(1, 'Pilih minimal 1 item untuk diklaim'),
  generalNote: z.string().optional(),
});

type ClaimFormValues = z.infer<typeof claimFormSchema>;

// --- Helper: get previously claimed qty per orderItemId ---
function getPreviousClaimedQty(claims: Claim[], orderItemId: number): number {
  let total = 0;
  claims.forEach((claim) => {
    claim.items?.forEach((ci) => {
      if (ci.orderItemId === orderItemId) {
        total += ci.qty;
      }
    });
  });
  return total;
}

// --- Main Form Component ---

function ClaimCreateForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get('orderId');

  const [submitting, setSubmitting] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState<number[]>([]);
  const [successData, setSuccessData] = useState<{
    claimNumber: string;
    orderNumber: string;
    itemCount: number;
  } | null>(null);

  // Load data
  const orders = storage.get<Order[]>(ORDERS_KEY) || [];
  const allClaims = storage.get<Claim[]>(CLAIMS_KEY) || [];
  const order = useMemo(() => orders.find((o) => o.id === Number(orderId)), [orders, orderId]);
  const orderItems = order?.items || [];

  // Previous claims for this order
  const orderClaims = useMemo(
    () => allClaims.filter((c) => c.orderId === Number(orderId)),
    [allClaims, orderId]
  );

  // Check if all items are fully claimed
  const isFullyClaimed = useMemo(() => {
    if (!orderItems.length) return false;
    return orderItems.every((item) => {
      const claimed = getPreviousClaimedQty(orderClaims, item.id);
      return claimed >= item.qty;
    });
  }, [orderItems, orderClaims]);

  // Check eligibility
  const isEligible = useMemo(() => {
    if (!order) return false;
    const isEligibleStatus = order.status === 'COMPLETED' || order.status === 'DELIVERED';
    const deadline = order.claimDeadlineAt ? new Date(order.claimDeadlineAt) : null;
    const isExpired = deadline ? new Date() > deadline : false;
    return isEligibleStatus && !isExpired && !isFullyClaimed;
  }, [order, isFullyClaimed]);

  // Form
  const methods = useForm<ClaimFormValues>({
    resolver: zodResolver(claimFormSchema),
    defaultValues: {
      items: [],
      generalNote: '',
    },
  });

  // Watch items for summary sidebar
  const watchedItems = useWatch({ control: methods.control, name: 'items' });

  // Not found state
  if (!orderId || !order) {
    return (
      <Card sx={{ p: 6, textAlign: 'center' }}>
        <DocumentTextIcon className="w-12 h-12 mx-auto mb-2" style={{ color: '#94a3b8' }} />
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Order Tidak Ditemukan
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Silakan ajukan klaim dari halaman detail order.
        </Typography>
        <Button variant="outlined" component={Link} href="/orders">
          Ke Daftar Order
        </Button>
      </Card>
    );
  }

  // Toggle item selection
  const handleToggleItem = useCallback(
    (orderItemId: number) => {
      const currentItems = methods.getValues('items');

      if (selectedItemIds.includes(orderItemId)) {
        // Remove
        setSelectedItemIds((prev) => prev.filter((id) => id !== orderItemId));
        const updated = currentItems.filter((item) => item.orderItemId !== orderItemId);
        methods.setValue('items', updated, { shouldValidate: true });
      } else {
        // Add
        const orderItem = orderItems.find((oi) => oi.id === orderItemId);
        if (!orderItem) return;
        const maxQty = orderItem.qty - getPreviousClaimedQty(orderClaims, orderItemId);
        if (maxQty <= 0) return;

        setSelectedItemIds((prev) => [...prev, orderItemId]);
        methods.setValue(
          'items',
          [
            ...currentItems,
            {
              orderItemId,
              issueType: ClaimIssueType.DAMAGED_ITEM,
              qty: 1,
              requestedResolution: '' as any,
              note: '',
              evidence: [],
            },
          ],
          { shouldValidate: true }
        );
      }
    },
    [selectedItemIds, orderItems, orderClaims, methods]
  );

  const handleRemoveItem = useCallback(
    (orderItemId: number) => {
      handleToggleItem(orderItemId);
    },
    [handleToggleItem]
  );

  // Submit
  const onSubmit = (data: ClaimFormValues) => {
    setSubmitting(true);

    const claims = storage.get<Claim[]>(CLAIMS_KEY) || [];
    const claimNumber = `CLM-${Date.now().toString().slice(-6)}`;
    const now = new Date().toISOString();

    const claimItems: ClaimItem[] = data.items.map((item, idx) => ({
      id: Date.now() + idx,
      claimId: claims.length + 100,
      orderItemId: item.orderItemId,
      issueType: item.issueType,
      qty: item.qty,
      note: item.note,
      requestedResolution: item.requestedResolution,
      createdAt: now,
      updatedAt: now,
    }));

    const newClaim: Claim = {
      id: claims.length + 100,
      claimNumber,
      orderId: order.id,
      resellerId: 1,
      createdByUserId: 1,
      status: ClaimStatus.SUBMITTED,
      note: data.generalNote,
      submittedAt: now,
      createdAt: now,
      updatedAt: now,
      items: claimItems,
    };

    setTimeout(() => {
      storage.set(CLAIMS_KEY, [newClaim, ...claims]);
      setSubmitting(false);
      setSuccessData({
        claimNumber,
        orderNumber: order.orderNumber,
        itemCount: data.items.length,
      });
    }, 1500);
  };

  const handleWhatsApp = () => {
    const message = `Halo Admin Ecostocks, saya telah mengajukan klaim ${successData?.claimNumber} untuk order ${order.orderNumber}. Mohon bantuannya untuk ditindaklanjuti. Terima kasih.`;
    window.open(`https://wa.me/628123456789?text=${encodeURIComponent(message)}`, '_blank');
  };

  // Build summary items for sidebar
  const summaryItems = (watchedItems || []).map((item) => ({
    orderItemId: item.orderItemId,
    issueType: item.issueType,
    qty: item.qty,
  }));

  // Get form-level item index for a given orderItemId
  const getFormIndex = (orderItemId: number): number => {
    const items = methods.getValues('items') || [];
    return items.findIndex((item) => item?.orderItemId === orderItemId);
  };

  return (
    <>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <Grid container spacing={4}>
            {/* === LEFT COLUMN: Main Form === */}
            <Grid size={{ xs: 12, md: 8 }}>
              <Stack spacing={3}>
                {/* Section 1: Eligibility Banner */}
                <ClaimEligibilityBanner order={order} isFullyClaimed={isFullyClaimed} />

                {/* Section 2: Order Items - Select for Claim */}
                <Card sx={{ p: 0, overflow: 'hidden' }}>
                  <Box sx={{ p: 2.5, pb: 1.5 }}>
                    <Typography variant="subtitle1" fontWeight={700}>
                      Pilih Item yang Bermasalah
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      Centang item yang ingin Anda ajukan klaim, lalu lengkapi detail per item.
                    </Typography>
                  </Box>

                  <Divider />

                  <Stack spacing={0} sx={{ p: 2 }}>
                    {orderItems.map((item) => {
                      const isSelected = selectedItemIds.includes(item.id);
                      const formIndex = isSelected ? getFormIndex(item.id) : -1;
                      const prevClaimed = getPreviousClaimedQty(orderClaims, item.id);
                      const maxQty = item.qty - prevClaimed;

                      // Fully claimed items are disabled
                      if (maxQty <= 0) {
                        return (
                          <Card
                            key={item.id}
                            sx={{
                              p: 2,
                              mb: 1.5,
                              opacity: 0.5,
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: 3,
                            }}
                          >
                            <Stack direction="row" spacing={1.5} alignItems="center">
                              <Box sx={{ flexGrow: 1 }}>
                                <Typography variant="subtitle2" fontWeight={600}>
                                  {item.nameSnapshot}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  SKU: {item.skuSnapshot} &bull; Qty: {item.qty}
                                </Typography>
                              </Box>
                              <Typography variant="caption" color="warning.main" fontWeight={600}>
                                Sudah diklaim penuh
                              </Typography>
                            </Stack>
                          </Card>
                        );
                      }

                      return (
                        <Box key={item.id} sx={{ mb: 1.5 }}>
                          <ClaimableItemCard
                            item={item}
                            index={formIndex >= 0 ? formIndex : 0}
                            isSelected={isSelected}
                            onToggle={handleToggleItem}
                            onRemove={handleRemoveItem}
                            previousClaimedQty={prevClaimed}
                          />
                        </Box>
                      );
                    })}
                  </Stack>

                  {/* Validation error for items array */}
                  {methods.formState.errors.items && !Array.isArray(methods.formState.errors.items) && (
                    <Box sx={{ px: 2, pb: 2 }}>
                      <Alert severity="error" sx={{ borderRadius: 2 }}>
                        {(methods.formState.errors.items as any)?.message || 'Pilih minimal 1 item'}
                      </Alert>
                    </Box>
                  )}
                </Card>

                {/* Section 3: General Note */}
                <Card sx={{ p: 2.5 }}>
                  <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                    Catatan Tambahan
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Tambahkan informasi umum terkait klaim ini (opsional).
                  </Typography>
                  <TextField
                    {...methods.register('generalNote')}
                    fullWidth
                    multiline
                    rows={3}
                    placeholder="Contoh: Paket diterima dalam kondisi basah, beberapa item terdampak..."
                    size="small"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                </Card>

                {/* Section 4: Submit */}
                <Card sx={{ p: 2.5 }}>
                  <Alert
                    severity="info"
                    sx={{ mb: 2.5, borderRadius: 2, '& .MuiAlert-message': { fontSize: '0.8rem' } }}
                  >
                    Dengan mengajukan klaim, Anda menyatakan bahwa informasi yang diberikan adalah benar.
                    Tim kami akan melakukan review dan menghubungi Anda melalui WhatsApp untuk tindak lanjut.
                  </Alert>

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <Button
                      variant="outlined"
                      component={Link}
                      href={`/orders/${order.id}`}
                      startIcon={<ArrowLeftIcon className="w-4 h-4" />}
                      sx={{ borderRadius: 2 }}
                    >
                      Kembali ke Order
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={submitting || !isEligible}
                      sx={{ px: 4, py: 1.2, borderRadius: 2, flexGrow: { sm: 1 } }}
                    >
                      {submitting ? (
                        <CircularProgress size={22} color="inherit" />
                      ) : (
                        `Ajukan Klaim (${selectedItemIds.length} item)`
                      )}
                    </Button>
                  </Stack>
                </Card>
              </Stack>
            </Grid>

            {/* === RIGHT COLUMN: Summary Sidebar === */}
            <Grid size={{ xs: 12, md: 4 }}>
              <ClaimSummarySidebar
                order={order}
                selectedItems={summaryItems}
                orderItems={orderItems}
              />
            </Grid>
          </Grid>
        </form>
      </FormProvider>

      {/* Success Dialog */}
      {successData && (
        <ClaimSuccessDialog
          open={!!successData}
          claimNumber={successData.claimNumber}
          orderNumber={successData.orderNumber}
          itemCount={successData.itemCount}
          onGoToClaims={() => router.push('/claims')}
          onContactWhatsApp={handleWhatsApp}
        />
      )}
    </>
  );
}

// --- Page Wrapper ---

export default function ClaimCreatePage() {
  return (
    <>
      <PageHeader
        title="Ajukan Klaim"
        subtitle="Laporkan masalah pada item pesanan Anda untuk ditindaklanjuti"
        breadcrumbs={[
          { label: 'Claims', path: '/claims' },
          { label: 'Ajukan Klaim' },
        ]}
      />

      <Suspense
        fallback={
          <Stack spacing={3}>
            <Skeleton variant="rounded" height={60} sx={{ borderRadius: 3 }} />
            <Skeleton variant="rounded" height={300} sx={{ borderRadius: 3 }} />
          </Stack>
        }
      >
        <ClaimCreateForm />
      </Suspense>
    </>
  );
}
