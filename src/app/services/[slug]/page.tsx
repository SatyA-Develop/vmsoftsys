import React from 'react';
import type { Metadata } from 'next';
import { services as staticServices } from '@/data/services';
import { getServiceBySlugForStatic, getServices } from '@/lib/wordpress';
import { extractJsonLd, getServiceSeo } from '@/lib/service-seo';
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

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const staticService = staticServices.find((service) => service.slug === params.slug);
  let wpService = null;

  if (!params.slug.includes('[')) {
    try {
      wpService = await getServiceBySlugForStatic(params.slug);
    } catch (error) {
      console.error(`Failed to fetch WP service SEO for ${params.slug}`);
    }
  }

  const seo = getServiceSeo(params.slug, wpService, staticService);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://vmsoftsys.com';
  const canonical = `${siteUrl}/services/${params.slug}/`;

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: canonical,
      siteName: 'VM Softsys',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
    },
  };
}

export default async function ServiceDetailPage({ 
  params 
}: { 
  params: { slug: string } 
}) {
  const staticService = staticServices.find((service) => service.slug === params.slug);
  let wpService = null;

  if (!params.slug.includes('[')) {
    try {
      wpService = await getServiceBySlugForStatic(params.slug);
    } catch (error) {
      console.error(`Failed to fetch WP service data for ${params.slug}`);
    }
  }

  const seo = getServiceSeo(params.slug, wpService, staticService);
  const schemaJson = extractJsonLd(seo.schema);

  return (
    <>
      {schemaJson && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaJson }}
        />
      )}
      <ServiceDetailClient params={params} initialService={wpService} initialSeo={seo} />
    </>
  );
}
