import type { Metadata } from 'next';
import { BrandScope, Container, LEAD_CLASS, PillButton, TITLE_CLASS } from 'kadesh/components/brand';
import { BrandNavigation, Footer } from 'kadesh/components/layout';
import { buildMissingPostMetadata } from 'kadesh/components/blog/blog-seo';
import { Routes } from 'kadesh/core/routes';

export const metadata: Metadata = buildMissingPostMetadata();

export default function BlogPostNotFound() {
  return (
    <BrandScope product="negocios" className="min-h-screen">
      <BrandNavigation />
      <main className="pb-20 pt-32 lg:pb-28 lg:pt-40">
        <Container>
          <div className="max-w-2xl">
            <h1 className={`${TITLE_CLASS} break-words text-k-ink`}>Artículo no encontrado</h1>
            <p className={`${LEAD_CLASS} mt-4`}>Este artículo no existe o ya no está publicado.</p>
            <div className="mt-8">
              <PillButton href={Routes.blog.index} fullWidthOnPhone>
                Volver al blog
              </PillButton>
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </BrandScope>
  );
}
