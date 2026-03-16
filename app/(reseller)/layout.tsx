'use client';

import { RouteGuard } from '@/components/layout/RouteGuard';
import ResellerLayout from '@/components/layout/ResellerLayout';

export default function ResellerMainLayout({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard>
      {/* We can use the ResellerLayout here to avoid wrapping it in every sub-page */}
      <ResellerLayout>
        {children}
      </ResellerLayout>
    </RouteGuard>
  );
}
