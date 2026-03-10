import Head from 'next/head';
import { assetUrl } from '@/lib/paths';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  ogType?: string;
  canonical?: string;
  noindex?: boolean;
}

export default function SEO({
  title = 'VM SoftSys - Digital Marketing & SEO Agency in Bangalore',
  description = 'Transform your business with VM SoftSys - Top-rated Digital Marketing Agency in Bangalore specializing in SEO, SEM, SMM, Web Design, and Branding. Boost your rankings and grow your ROI.',
  keywords = 'digital marketing agency bangalore, SEO services bangalore, search engine optimization, SEM, SMM, web design bangalore, content marketing, PPC services, branding agency, VM SoftSys',
  ogImage = '/og-image.jpg',
  ogType = 'website',
  canonical,
  noindex = false,
}: SEOProps) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://digitalmarketingbengaluru.co.in/vmsoftsys';
  const fullTitle = title.includes('VM SoftSys') ? title : `${title} | VM SoftSys`;
  const canonicalUrl = canonical || siteUrl;

  return (
    <Head>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="VM SoftSys" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
      <meta name="language" content="English" />
      <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow'} />
      <meta name="googlebot" content={noindex ? 'noindex, nofollow' : 'index, follow'} />
      
      {/* Canonical URL */}
      <link rel="canonical" href={canonicalUrl} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage.startsWith('http') ? ogImage : `${siteUrl}${ogImage}`} />
      <meta property="og:site_name" content="VM SoftSys" />
      <meta property="og:locale" content="en_US" />
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={canonicalUrl} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={ogImage.startsWith('http') ? ogImage : `${siteUrl}${ogImage}`} />
      <meta name="twitter:creator" content="@vmsoftsys" />
      
      {/* Additional Meta Tags */}
      <meta name="theme-color" content="#1976D2" />
      <meta name="msapplication-TileColor" content="#1976D2" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      
      {/* Favicon */}
      <link rel="icon" href={assetUrl('/favicon.png')} type="image/png" />
      <link rel="apple-touch-icon" href={assetUrl('/favicon.png')} />
      <link rel="manifest" href={assetUrl('/site.webmanifest')} />
      
      {/* Schema.org JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'VM SoftSys',
            url: siteUrl,
            logo: `${siteUrl}/logo.png`,
            description: description,
            address: {
              '@type': 'PostalAddress',
              addressCountry: 'IN',
            },
            contactPoint: {
              '@type': 'ContactPoint',
              contactType: 'Customer Service',
              email: 'info@vmsoftsys.com',
            },
            sameAs: [
              'https://www.facebook.com/vmsoftsys',
              'https://twitter.com/vmsoftsys',
              'https://www.linkedin.com/company/vmsoftsys',
            ],
          }),
        }}
      />
    </Head>
  );
}
