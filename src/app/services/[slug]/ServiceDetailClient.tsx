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
import { getServiceBySlug as getWPServiceBySlug } from '@/lib/wordpress';
import SEO from '@/components/SEO';
import ProjectForm from '@/components/forms/ProjectForm';
import { decodeHTML } from '@/lib/dom-utils';
import styles from './page.module.css';

const DynamicIcon = ({ name, className }: { name: string, className?: string }) => {
  const IconComponent = (Icons as any)[name];
  if (!IconComponent) return null;
  return <IconComponent className={className} />;
};

// Local decodeHTML removed, using shared utility

export default function ServiceDetailClient({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const [wpContent, setWpContent] = useState<string | null>(null);
  const [wpTitle, setWpTitle] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    const fetchData = async () => {
      try {
        const wpData = await getWPServiceBySlug(slug);
        if (wpData) {
          setWpContent(wpData.content?.rendered || null);
          setWpTitle(wpData.title?.rendered || null);
        }
      } catch (err: any) {
        console.error(`No WP service data found for "${slug}":`, err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  if (!slug) return null;

  const staticService = getStaticServiceBySlug(slug);

  // If no static service found AND WP data still loading — show loader
  if (!staticService && loading) {
    return (
      <div className={styles.container} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <LuLoader size={48} className="animate-spin" style={{ color: 'var(--primary-blue)' }} />
      </div>
    );
  }

  // If no static service AND no WP data either — genuine 404
  if (!staticService && !wpTitle && !wpContent) {
    return (
      <div className={styles.container} style={{ padding: '10rem 2rem', textAlign: 'center' }}>
        <h2>Service Not Found</h2>
        <Link href="/services" className="btn-brand mt-4" prefetch={false}>Back to Services</Link>
      </div>
    );
  }

  // Decide if we use dynamic content or static fallback
  const hasSubstantialWPContent = wpContent && wpContent.replace(/<[^>]*>/g, '').trim().length > 20;

  const sanitizeContent = (content: string) => {
    return content
      .replace(/&nbsp;/gi, ' ')
      .replace(/\u00A0/g, ' ')     // literal non-breaking space
      .replace(/\u00AD/g, '')      // soft hyphen
      .replace(/&#160;/g, ' ')     // decoded non-breaking space
      .replace(/[\u200B\u200C\u200D\uFEFF]/g, '') // zero-width characters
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
    title: wpTitle ? decodeHTML(wpTitle) : (staticService?.title || 'Our Service'),
    fullDesc: hasSubstantialWPContent 
      ? sanitizeContent(wpContent!) 
      : (staticService?.fullDesc || staticService?.desc || ''),
    excerpt: staticService?.shortDesc || (hasSubstantialWPContent 
      ? wpContent!.replace(/<[^>]*>?/gm, '').substring(0, 180).trim() + '...' 
      : staticService?.desc || ''),
    icon: staticService?.icon || 'Code',
    image: staticService?.image || '/images/service-placeholder.jpg',
    features: staticService?.features || [],
    technologies: staticService?.technologies || [],
    faqs: staticService?.faqs || [],
    isDynamic: !!hasSubstantialWPContent
  };

  return (
    <>
      <SEO 
        title={`${service.title} - VM Softsys`}
        description={service.excerpt}
      />

      <div className={styles.container}>
        {/* Breadcrumb Sticky Bar */}
        <div className={styles.breadcrumbWrapper}>
          <div className={styles.breadcrumbs}>
            <Link href="/" prefetch={false}>Home</Link>
            <LuChevronRight size={14} className={styles.breadSeparator} />
            <Link href="/services" prefetch={false}>Services</Link>
            <LuChevronRight size={14} className={styles.breadSeparator} />
            <span className={styles.breadCurrent}>{decodeHTML(service.title)}</span>
          </div>
        </div>

        {/* Hero Section */}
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

        {/* Excerpt Section */}
        <section className={styles.excerptSection}>
          <div className={styles.excerptContainer}>
             <p>{service.excerpt}</p>
          </div>
        </section>

        {/* Main Content Layout */}
        <div className={styles.mainLayout}>
          {/* Main Article Area */}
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
                <div className={styles.fullDesc}>{service.fullDesc}</div>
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

          {/* Sidebar */}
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
                  {service.features.map((f, i) => (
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
                  {service.technologies.map((t, i) => (
                    <span key={i} className={styles.techTag}>{t}</span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Logos Section - Common for all services */}
        <section className={styles.logosSection}>
           <div className={styles.logosContainer}>
             <div className="text-center mb-5">
               <h3 style={{ color: 'var(--primary-blue)', fontSize: '2rem', fontWeight: 800, textAlign: 'center', marginBottom: '2rem' }}>
                 We Drive Brand Growth with {service.title}
               </h3>
             </div>
             
             <div className="mb-4">
               <img src={assetUrl("/assets/Apollo-logos.png")} className="img-fluid w-100" alt="Apollo Hospitals" />
             </div>

             <div className="mb-5">
               <img src={assetUrl("/assets/clients-logo.png")} className="img-fluid w-100" alt="Other clients" />
             </div>

             <div className={styles.clientLogosGrid}>
                {[
                  { name: 'Dhee', src: '/assets/dhee-logo-client.png' },
                  { name: 'Inlingua', src: '/assets/inlingua-client.png' },
                  { name: 'SV Foods', src: '/assets/svbhavana-client-logo.png' },
                  { name: 'Trustwell', src: '/assets/trustwell-hospitals-logo-client.png' },
                  { name: 'Vega Express', src: '/assets/vegaexpress-logo-client.png' }
                ].map((c, i) => (
                  <div key={i}>
                    <img src={assetUrl(c.src)} alt={c.name} style={{ maxWidth: '160px', height: 'auto', display: 'block' }} />
                  </div>
                ))}
             </div>
           </div>
        </section>

        {/* Industries We Serve Section - Common for all services */}
        <section className={styles.industriesSection}>
           <div className={styles.centeredHeader}>
             <h2 className={styles.sectionTitle}>Industries We Serve with Our {service.title} Solutions</h2>
             <p>Tailored solutions for every business landscape.</p>
           </div>
           
           <div className={styles.industryGrid}>
             {[
               { name: 'Healthcare', image: '/assets/health-care.png' },
               { name: 'Ecommerce', image: '/assets/ecommerce.png' },
               { name: 'Education', image: '/assets/education.png' },
               { name: 'Technology', image: '/assets/technology.png' }
             ].map((ind, i) => {
               // Simplify title for the label (e.g., "PPC Services Bangalore" -> "PPC")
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

        {/* Full Width Contact Form Section */}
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
                  {service.faqs.map((faq, i) => (
                    <div key={i} className={styles.faqItem}>
                       <h4>{faq.question}</h4>
                       <p>{faq.answer}</p>
                    </div>
                  ))}
               </div>
            </div>
          </section>
        )}

        {/* Back Navigation */}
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
