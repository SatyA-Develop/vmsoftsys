'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  LuArrowLeft, 
  LuCircleCheck, 
  LuChevronRight, 
  LuClock, 
  LuZap,
  LuArrowRight,
  LuLoader
} from 'react-icons/lu';
import { assetUrl } from '@/lib/paths';
import * as Icons from 'react-icons/lu';
import { getServiceBySlug as getStaticServiceBySlug } from '@/data/services';
import { getServiceBySlug as getWPServiceBySlug, getClientLogos } from '@/lib/wordpress';
import SEO from '@/components/SEO';
import ProjectForm from '@/components/forms/ProjectForm';
import { decodeHTML } from '@/lib/dom-utils';
import { getServiceSeo, stripSchemaBlocks, type ResolvedServiceSeo } from '@/lib/service-seo';
import styles from './page.module.css';

const DynamicIcon = ({ name, className }: { name: string, className?: string }) => {
  const iconKey = `Lu${name}`;
  const IconComponent = (Icons as any)[iconKey];
  if (!IconComponent) return null;
  return <IconComponent className={className} />;
};

export default function ServiceDetailClient({
  params,
  initialService = null,
  initialSeo,
}: {
  params: { slug: string };
  initialService?: any;
  initialSeo?: ResolvedServiceSeo;
}) {
  const { slug } = params;
  const [wpData, setWpData] = useState<any>(initialService);
  const [wpContent, setWpContent] = useState<string | null>(initialService?.content?.rendered || null);
  const [wpTitle, setWpTitle] = useState<string | null>(initialService?.title?.rendered || null);
  const [loading, setLoading] = useState(!initialService);
  const [dynamicClients, setDynamicClients] = useState<any[]>([]);
  const [selectedLogoIndex, setSelectedLogoIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!slug) return;

    const fetchData = async () => {
      try {
        const data = await getWPServiceBySlug(slug);
        if (data) {
          setWpData(data);
          setWpContent(data.content?.rendered || null);
          setWpTitle(data.title?.rendered || null);
        }
      } catch (err: any) {
        console.error(`No WP service data found for "${slug}":`, err.message);
      } finally {
        setLoading(false);
      }
    };
    const fetchClients = async () => {
      try {
        const clientsData = await getClientLogos();
        if (clientsData && clientsData.length > 0) {
          setDynamicClients(clientsData.map((l: any) => ({
            name: l.title?.rendered || 'Client',
            logo: l.featured_image_url || l._embedded?.['wp:featuredmedia']?.[0]?.source_url || assetUrl('/logo.png')
          })));
        }
      } catch (err) {
        console.error('Failed to fetch client logos:', err);
      }
    };

    if (!initialService) {
      fetchData();
    }
    fetchClients();
  }, [slug, initialService]);

  const clients = dynamicClients.length > 0 ? dynamicClients : [
    { name: 'HCG Mysore', logo: 'https://vmsoftsys.com/wp-content/uploads/2026/03/MYSORE.png' },
    { name: 'HCG Bangalore', logo: 'https://vmsoftsys.com/wp-content/uploads/2026/03/BANGALORE.png' },
    { name: 'HCG Lucknow', logo: 'https://vmsoftsys.com/wp-content/uploads/2026/03/LUCKNOW.png' },
    { name: 'HCG Hyderabad', logo: 'https://vmsoftsys.com/wp-content/uploads/2026/03/HYDERABAD.png' },
    { name: 'HCG Indore', logo: 'https://vmsoftsys.com/wp-content/uploads/2026/03/INDORE.png' },
    { name: 'NU Hospitals', logo: '/assets/client-logo/nu-logo.webp' },
    { name: 'HCG', logo: '/assets/client-logo/HCG-Logo.webp' },
    { name: 'CNC', logo: '/assets/client-logo/cnc-logo.webp' },
    { name: 'Deepasri', logo: '/assets/client-logo/deepasri-logo.webp' },
    { name: 'Mind', logo: '/assets/client-logo/mind-logo.webp' },
    { name: 'Peps', logo: '/assets/client-logo/peps-logo.webp' },
  ];

  const openLightbox = (index: number) => {
    setSelectedLogoIndex(index);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    setSelectedLogoIndex(null);
    document.body.style.overflow = 'auto';
  };

  const nextLogo = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedLogoIndex((prev) => (prev !== null ? (prev + 1) % clients.length : null));
  };

  const prevLogo = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedLogoIndex((prev) => (prev !== null ? (prev - 1 + clients.length) % clients.length : null));
  };

  if (!slug) return null;

  const staticService = getStaticServiceBySlug(slug);

  // loading check for the initial fetch
  if (!staticService && loading) {
    return (
      <div className={styles.container} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <LuLoader size={48} className="animate-spin" style={{ color: 'var(--primary-blue)' }} />
      </div>
    );
  }

  // 404 check
  if (!staticService && !wpTitle && !wpContent && !loading) {
    return (
      <div className={styles.container} style={{ padding: '10rem 2rem', textAlign: 'center' }}>
        <h2>Service Not Found</h2>
        <Link href="/services" className="btn-brand mt-4" prefetch={false}>Back to Services</Link>
      </div>
    );
  }

  const contentWithoutSchema = stripSchemaBlocks(wpContent || '');
  const hasWPContent = contentWithoutSchema && contentWithoutSchema.trim().length > 0;
  const wpTextLength = contentWithoutSchema ? contentWithoutSchema.replace(/<[^>]*>/g, '').trim().length : 0;
  
  // A service is "Dynamic" if it's NOT in our static data files, 
  // OR if it is in static files but has a large amount of custom WP content.
  const isActuallyDynamic = !staticService;
  const hasSubstantialWPContent = wpTextLength > 30;
  const shouldShowAsDynamicPage = hasSubstantialWPContent; // Use the full scraped page look only for substantial content

  const sanitizeContent = (content: string) => {
    if (!content) return '';
    return stripSchemaBlocks(content)
      .replace(/\u00AD/g, '')
      .replace(/\u00A0/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&#160;/g, ' ')
      .replace(/&#xA0;/gi, ' ')
      .replace(/&shy;/gi, '')
      .replace(/&#173;/g, '')
      .replace(/&#xAD;/gi, '')
      .replace(/[\u200B\u200C\u200D\uFEFF]/g, '')
      .replace(/(\w)-\s+(\w)/g, '$1$2')
      .replace(/\[contact-form-7.*?\]/g, '')
      .replace(/<form\b[^>]*>[\s\S]*?<\/form>/gi, '')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<select\b[^>]*>[\s\S]*?<\/select>/gi, '')
      .replace(/<textarea\b[^>]*>[\s\S]*?<\/textarea>/gi, '')
      .replace(/<input\b[^>]*\/?>/gi, '')
      .replace(/<button\b[^>]*>[\s\S]*?<\/button>/gi, '')
      .replace(/<label\b[^>]*>[\s\S]*?<\/label>/gi, '')
      .replace(/<div[^>]*class="[^"]*g-recaptcha[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')
      .replace(/<div[^>]*g-recaptcha[^>]*>\s*<\/div>/gi, '')
      .replace(/<div[^>]*class="[^"]*form-group[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')
      .replace(/<h[1-6][^>]*>\s*ENQUIRE NOW\s*<\/h[1-6]>/gi, '')
      .replace(/<h[1-6][^>]*>\s*GET A QUOTE\s*<\/h[1-6]>/gi, '')
      .replace(/ENQUIRE NOW/gi, '')
      .replace(/GET A QUOTE/gi, '')
      .replace(/SEND MESSAGE/gi, '')
      .replace(/Enter Your Name\s*\*/gi, '')
      .replace(/Enter Mobile Number\s*\*/gi, '')
      .replace(/Enter Your Email Id\s*\*/gi, '')
      .replace(/Your Message/gi, '')
      .replace(/<a[^>]*>\s*ENQUIRE NOW\s*<\/a>/gi, '')
      .replace(/<a[^>]*>\s*Request a Free[^<]*<\/a>/gi, '')
      .replace(/Services\s+Services\s+SEO\s+SEM\s+Social Media\s+Web Development\s+UI\s*&\s*UX Design\s+Branding\s+ORM\s+Content Marketing/gi, '')
      .replace(/Services\s*Services/gi, '')
      .replace(/\bServices\s+SEO\s+SEM\b/gi, '')
      .replace(/<section[^>]*class="[^"]*footer-bottom[^"]*"[^>]*>[\s\S]*?<\/section>/gi, '')
      .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
      .replace(/&copy;\s*VM Softsys 202[0-9] All Rights Reserved/gi, '')
      .replace(/©\s*VM Softsys 202[0-9] All Rights Reserved/gi, '')
      .replace(/<p>\s*<\/p>/g, '')
      .replace(/<div[^>]*>\s*<\/div>/g, '');
  };

  const service = {
    ...staticService,
    title: initialSeo?.h1 || (wpTitle ? decodeHTML(wpTitle) : (staticService?.title || 'Our Service')),
    // If it's a new service, ALWAYS use WP content. If it's a static one, only override if WP content is meaningful.
    fullDesc: (isActuallyDynamic && hasWPContent) || hasSubstantialWPContent 
      ? sanitizeContent(contentWithoutSchema) 
      : (staticService?.fullDesc || staticService?.desc || ''),
    excerpt: staticService?.shortDesc || (hasWPContent 
      ? contentWithoutSchema.replace(/<[^>]*>?/gm, '').substring(0, 180).trim() + '...' 
      : staticService?.desc || ''),
    icon: (wpData?.acf?.icon && wpData.acf.icon !== "" && wpData.acf.icon !== "Settings") 
      ? wpData.acf.icon 
      : (staticService?.icon || wpData?.acf?.icon || 'Settings'),
    image: staticService?.image || '/images/service-placeholder.jpg',
    features: (wpData?.acf?.features && wpData.acf.features.length > 0 && wpData.acf.features[0] !== "") 
      ? wpData.acf.features 
      : (staticService?.features || []),
    technologies: staticService?.technologies || [],
    faqs: staticService?.faqs || [],
    isDynamic: shouldShowAsDynamicPage
  };
  const currentSeo = initialSeo || getServiceSeo(slug, wpData, staticService);

  return (
    <>
      <SEO 
        title={currentSeo.title || `${service.title} - VM Softsys`}
        description={currentSeo.description || service.excerpt}
        canonical={`https://vmsoftsys.com/services/${slug}/`}
      />

      <div className={styles.container}>
        <div className={styles.breadcrumbWrapper}>
          <div className={styles.breadcrumbs}>
            <Link href="/" prefetch={false}>Home</Link>
            <LuChevronRight size={14} className={styles.breadSeparator} />
            <Link href="/services" prefetch={false}>Services</Link>
            <LuChevronRight size={14} className={styles.breadSeparator} />
            <span className={styles.breadCurrent}>{decodeHTML(service.title)}</span>
          </div>
        </div>

        <section className={styles.hero}>
          <div className={styles.heroGrid}>
            <div className={styles.heroContent}>
              <div className={styles.iconBadge}>
                {typeof service.icon === 'string' && service.icon.startsWith('/') ? (
                  <img src={assetUrl(service.icon)} alt="" width={48} height={48} />
                ) : (
                  <DynamicIcon name={service.icon as string || 'Code'} className="w-12 h-12 text-primary-blue" />
                )}
              </div>
              <h1 dangerouslySetInnerHTML={{ __html: service.title }}></h1>
              <div className={styles.heroMeta}>
                <div className={styles.metaItem}>
                  <LuClock size={20} />
                  <span>Strategic Planning</span>
                </div>
                <div className={styles.metaItem}>
                  <LuZap size={20} />
                  <span>Performance Driven</span>
                </div>
              </div>
              <div className={styles.heroActions}>
                <Link href="/contact" className="btn-brand btn-large" prefetch={false}>
                  Get Started Today
                  <LuArrowRight size={20} />
                </Link>
              </div>
            </div>
            
            <div className={styles.heroImage}>
              {service.bannerImage && (
                <div className={styles.bannerContainer}>
                  <img src={assetUrl(service.bannerImage)} alt={service.title} className={styles.banner} />
                </div>
              )}
            </div>
          </div>
        </section>

        <section className={styles.excerptSection}>
          <div className={styles.excerptContainer}>
             <p>{service.excerpt}</p>
          </div>
        </section>

        <div className={styles.mainLayout}>
          <main className={styles.contentArea}>
            {service.image && (
              <div className={styles.featuredImageWrapper}>
                <img src={assetUrl(service.image)} alt={service.title} className={styles.featuredImage} />
              </div>
            )}
            
            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '5rem 0', gap: '1rem', color: 'var(--text-muted)' }}>
                <LuLoader size={40} className="animate-spin" />
                <p>Loading service details...</p>
              </div>
            ) : service.isDynamic ? (
              <div className={styles.scrapedOuter}>
                <div className={styles.scrapedContent} dangerouslySetInnerHTML={{ __html: service.fullDesc }}></div>
              </div>
            ) : (
              <div className={styles.staticContent}>
                <h2>Overview</h2>
                <div className={styles.fullDesc} dangerouslySetInnerHTML={{ __html: service.fullDesc }}></div>
                <h2>Our Strategy</h2>
                <p style={{fontSize: '1.2rem', lineHeight: '1.8', color: 'var(--text-secondary)'}}>
                  At VM Softsys, our approach to {service.title} is built on a foundation of data and creativity. 
                  We don't just provide a service; we partner with you to understand your business DNA. 
                  This allows us to craft bespoke solutions that aren't just aesthetically pleasing or technically sound, 
                  but specifically engineered to drive your unique business objectives.
                </p>
              </div>
            )}
          </main>

          <aside className={styles.sidebar}>
            <div className={styles.sidebarForm}>
              <ProjectForm 
                compact 
                title="Quick Enquiry" 
                defaultService={service.title} 
              />
            </div>

            {service.features && service.features.length > 0 && (
              <div className={styles.sidebarWidget}>
                <h3>What We Deliver</h3>
                <div className={styles.featureList}>
                  {service.features.map((f: any, i: number) => (
                    <div key={i} className={styles.featureItem}>
                      <LuCircleCheck size={18} />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {service.technologies && service.technologies.length > 0 && (
              <div className={styles.sidebarWidget}>
                <h3>Technologies</h3>
                <div className={styles.techList}>
                  {service.technologies.map((t: any, i: number) => (
                    <span key={i} className={styles.techTag}>{t}</span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        <section className={styles.logosSection}>
           <div className={styles.logosContainer}>
             <div className="text-center mb-5">
               <h3 style={{ color: 'var(--primary-blue)', fontSize: '2.5rem', fontWeight: 800, textAlign: 'center', marginBottom: '3rem' }}>
                 We Drive Brand Growth with {service.title}
               </h3>
             </div>
             
             <div className={styles.clientGrid}>
               {clients.map((c, i) => (
                 <div 
                   key={i} 
                   className={styles.clientCard}
                   onClick={() => openLightbox(i)}
                 >
                   <img src={assetUrl(c.logo)} alt={c.name} className={styles.clientImage} />
                 </div>
               ))}
             </div>

             {/* Lightbox Carousel */}
             {selectedLogoIndex !== null && (
               <div className={styles.lightbox} onClick={closeLightbox}>
                 <button className={styles.closeBtn} onClick={closeLightbox}>&times;</button>
                 <button className={styles.navBtnPrev} onClick={prevLogo}>&#10094;</button>
                 
                 <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
                   <img 
                     src={assetUrl(clients[selectedLogoIndex].logo)} 
                     alt={clients[selectedLogoIndex].name} 
                     className={styles.lightboxImage}
                   />
                   <p className={styles.lightboxTitle}>{clients[selectedLogoIndex].name}</p>
                 </div>

                 <button className={styles.navBtnNext} onClick={nextLogo}>&#10095;</button>
               </div>
             )}
           </div>
        </section>

        <section className={styles.industriesSection}>
           <div className={styles.centeredHeader}>
             <h2 className={styles.sectionTitle}>Industries We Serve With Our {service.title} Solutions</h2>
             <p>Tailored solutions for every business landscape.</p>
           </div>
           
           <div className={styles.industryGrid}>
             {[
               { name: 'Healthcare', image: '/assets/health-care.png' },
               { name: 'Ecommerce', image: '/assets/ecommerce.png' },
               { name: 'Education', image: '/assets/education.png' },
               { name: 'Technology', image: '/assets/technology.png' }
             ].map((ind, i) => {
               const shortServiceName = service.title
                 .replace(/Services/gi, '')
                 .replace(/Bangalore/gi, '')
                 .replace(/Development/gi, '')
                 .trim();

               return (
                 <div key={i} className={styles.industryCard}>
                   <div className={styles.industryImage}>
                     <img src={assetUrl(ind.image)} alt={ind.name} />
                     <div className={styles.industryOverlay}>
                       <h3>{ind.name} <br/> {shortServiceName}</h3>
                     </div>
                   </div>
                 </div>
               );
             })}
           </div>
        </section>

        <section className={styles.fullWidthForm}>
           <div className={styles.formWrapper}>
              <ProjectForm 
                title={`Let's discuss your ${service.title} project`}
                subtitle="Fill out the form below and our experts will get back to you within 24 hours."
              />
           </div>
        </section>

        {service.faqs && service.faqs.length > 0 && (
          <section className={styles.bottomSections}>
            <div className={styles.faqSection}>
               <h2 className={styles.sectionTitle}>Common Questions</h2>
               <div className={styles.faqGrid}>
                  {service.faqs.map((faq: any, i: number) => (
                    <div key={i} className={styles.faqItem}>
                       <h4>{faq.question}</h4>
                       <p>{faq.answer}</p>
                    </div>
                  ))}
               </div>
            </div>
          </section>
        )}

        <div className={styles.backContainer}>
          <Link href="/services" className={styles.backLink} prefetch={false}>
             <LuArrowLeft size={24} />
             <span>Explore All Services</span>
          </Link>
        </div>
      </div>
    </>
  );
}
