import React from 'react';
import BlogDetailClient from './BlogDetailClient';
import { getPosts } from '@/lib/wordpress';
import { blogPosts as staticPosts } from '@/data/blog';

export async function generateStaticParams() {
  const staticSlugs = staticPosts.map(p => ({ slug: p.slug }));
  let wpSlugs: { slug: string }[] = [...staticSlugs];
  try {
    const wpPosts = await getPosts();
    if (wpPosts && wpPosts.length > 0) {
      wpSlugs = wpPosts.map((p: any) => ({ slug: p.slug }));
    }
  } catch (error) {
    console.error("Failed to fetch wp posts for static params");
  }

  // Deduplicate slugs
  const uniqueSlugs = Array.from(new Set(wpSlugs.map(s => s.slug))).map(slug => ({ slug }));
  
  // Next.js 14 with output: export requires at least one param for dynamic segments during build
  if (uniqueSlugs.length === 0) {
    return [{ slug: 'latest-insights' }];
  }

  return uniqueSlugs;
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  return <BlogDetailClient params={params} />;
}
