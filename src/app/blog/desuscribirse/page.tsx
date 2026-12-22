import { Suspense } from 'react';
import type { Metadata } from 'next';
import { BrandScope } from 'kadesh/components/brand';
import { BrandNavigation, Footer } from 'kadesh/components/layout';
import UnsubscribeBlogClient from 'kadesh/components/blog/UnsubscribeBlogClient';

export const metadata: Metadata = {
  title: 'Cancelar suscripción | Blog Kadesh Negocios',
  robots: { index: false, follow: false },
};

export default function UnsubscribeBlogPage() {
  return (
    <BrandScope product="negocios" className="min-h-screen">
      <BrandNavigation />
      <main>
        <Suspense fallback={null}>
          <UnsubscribeBlogClient />
        </Suspense>
      </main>
      <Footer />
    </BrandScope>
  );
}
