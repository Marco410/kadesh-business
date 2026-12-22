"use client";

import { BrandScope } from 'kadesh/components/brand';
import { BrandNavigation, Footer } from 'kadesh/components/layout';
import { usePostView } from 'kadesh/components/blog/hooks/usePostView';
import BlogPostDetailComponent from 'kadesh/components/blog/post/BlogPostDetail';
import type {
  BlogPostDetail,
  BlogSidebarCategory,
  RelatedPostsResult,
} from 'kadesh/components/blog/types';

export default function BlogPostPageClient({
  post,
  related,
  categories,
}: {
  post: BlogPostDetail;
  related?: RelatedPostsResult;
  categories?: BlogSidebarCategory[];
}) {
  usePostView(post.id);

  return (
    <BrandScope product="negocios" className="min-h-screen">
      <BrandNavigation />
      <BlogPostDetailComponent post={post} related={related} categories={categories} />
      <Footer />
    </BrandScope>
  );
}
