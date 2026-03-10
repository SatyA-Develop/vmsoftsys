import React from 'react';
import BlogDetailClient from './BlogDetailClient';
import { getPosts } from '@/lib/wordpress';

export async function generateStaticParams() {
  let wpSlugs: { slug: string }[] = [];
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
  return uniqueSlugs;
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  return <BlogDetailClient params={params} />;
}
