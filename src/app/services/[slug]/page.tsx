import React from 'react';
import { services as staticServices } from '@/data/services';
import { getServices } from '@/lib/wordpress';
import ServiceDetailClient from './ServiceDetailClient';

export async function generateStaticParams() {
  const staticSlugs = staticServices.map((s) => ({ slug: s.slug }));

  let wpSlugs: { slug: string }[] = [];
  try {
    const wpServices = await getServices();
    if (Array.isArray(wpServices) && wpServices.length > 0) {
      wpSlugs = wpServices.map((s: any) => ({ slug: s.slug }));
    }
  } catch (error) {
    console.error('Failed to fetch WP service slugs for static params');
  }

  // Merge and deduplicate
  const allSlugs = [...staticSlugs, ...wpSlugs];
  return Array.from(new Set(allSlugs.map(s => s.slug))).map(slug => ({ slug }));
}

export default async function ServiceDetailPage({ 
  params 
}: { 
  params: { slug: string } 
}) {
  return <ServiceDetailClient params={params} />;
}
