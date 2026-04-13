'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getJobs, getPosts, getServices, getClientLogos } from '@/lib/wordpress';
import ProjectForm from '@/components/forms/ProjectForm';
import { LuMail, LuPhone, LuArrowRight, LuQuote, LuSettings, LuLoader } from 'react-icons/lu';
import * as Icons from 'react-icons/lu';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import HeroSlider from '@/components/HeroSlider';
import SEO from '@/components/SEO';
import { decodeHTML, getCleanExcerpt } from '@/lib/dom-utils';
import { services as hardcodedServices } from '@/data/services';
import { assetUrl } from '@/lib/paths';
import styles from './page.module.css';

// Local decodeHTML removed, using shared utility from @/lib/dom-utils

const DynamicIcon = ({ name, size = 48 }: { name: string; size?: number }) => {
  const iconKey = `Lu${name}`;
  const IconComponent = (Icons as any)[iconKey];
  if (!IconComponent) return <LuSettings size={size} />;
  return <IconComponent size={size} />;
};


export default function Home() {
  const [dynamicBlogs, setDynamicBlogs] = useState<any[]>([]);
  const [dynamicServices, setDynamicServices] = useState<any[]>([]);
  const [dynamicClients, setDynamicClients] = useState<any[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);

  const stats = [
    { value: '5000+', label: 'Keyword Ranking' },
    { value: '3000+', label: 'Web Page Designs' },
    { value: '100+', label: 'Projects Completed' },
    { value: '25+', label: 'Happy Clients' },
  ];

  const clients = dynamicClients.length > 0 ? dynamicClients : [
    { name: 'HCG Mysore', logo: 'http://localhost/vmsoftsys/wp-content/uploads/2026/03/MYSORE.png' },
    { name: 'HCG Bangalore', logo: 'http://localhost/vmsoftsys/wp-content/uploads/2026/03/BANGALORE.png' },
    { name: 'HCG Lucknow', logo: 'http://localhost/vmsoftsys/wp-content/uploads/2026/03/LUCKNOW.png' },
    { name: 'HCG Hyderabad', logo: 'http://localhost/vmsoftsys/wp-content/uploads/2026/03/HYDERABAD.png' },
    { name: 'HCG Indore', logo: 'http://localhost/vmsoftsys/wp-content/uploads/2026/03/INDORE.png' },
    { name: 'NU Hospitals', logo: '/assets/client-logo/nu-logo.webp' },
    { name: 'HCG', logo: '/assets/client-logo/HCG-Logo.webp' },
    { name: 'CNC', logo: '/assets/client-logo/cnc-logo.webp' },
    { name: 'Deepasri', logo: '/assets/client-logo/deepasri-logo.webp' },
    { name: 'Mind', logo: '/assets/client-logo/mind-logo.webp' },
    { name: 'Peps', logo: '/assets/client-logo/peps-logo.webp' },
  ];

  const gridLogos = clients;

  const fallbackBlogs = [
    {
      title: '5 Digital Marketing Practices For the Healthcare Industry',
      desc: 'We all know how the healthcare industry is getting competitive with every passing day. To gain more attention, every single industry is taking the assistance of digital marketing...',
      image: '/assets/blog1.png',
      slug: '5-digital-marketing-practices-for-the-healthcare-industry'
    },
    {
      title: '7 Noticeable Digital Marketing Practices to Follow This Year',
      desc: 'We all know how the demand for digital agencies is getting higher with every passing day. Today, businesses are competing online literally on every channel available...',
      image: '/assets/blog2.png',
      slug: '7-noticeable-digital-marketing-practices-to-follow-this-year'
    }
  ];

  useEffect(() => {
    const fetchLatestData = async () => {
      try {
        const [posts, wpServices] = await Promise.all([
          getPosts(),
          getServices()
        ]);

        if (Array.isArray(posts)) {
          const latest = posts.slice(0, 3).map((p: any) => ({
            title: decodeHTML(p.title.rendered),
            desc: getCleanExcerpt(p.excerpt?.rendered || '', 150),
            image: p._embedded?.['wp:featuredmedia']?.[0]?.source_url || assetUrl('/assets/blog1.png'),
            slug: p.slug
          }));
          if (latest.length > 0) setDynamicBlogs(latest);
        }

        if (Array.isArray(wpServices) && wpServices.length > 0) {
          setDynamicServices(wpServices.map((s: any) => {
            const staticMatch = hardcodedServices.find(h => h.slug === s.slug);
            return {
              title: decodeHTML(s.title.rendered),
              desc: getCleanExcerpt(s.excerpt?.rendered || '', 80),
              icon: staticMatch?.icon || s.acf?.icon || 'Settings',
              link: `/services/${s.slug}`,
              slug: s.slug
            };
          }));
        } else {
          setDynamicServices(hardcodedServices.map(s => ({
            ...s,
            title: decodeHTML(s.title),
            desc: decodeHTML(s.desc)
          })));
        }
      } catch (err) {
        console.error('Failed to fetch data for homepage:', err);
        setDynamicServices(hardcodedServices.slice(0, 4));
      } finally {
        setServicesLoading(false);
      }
    };

    const fetchClients = async () => {
      try {
        const clientsData = await getClientLogos();
        if (clientsData && clientsData.length > 0) {
          setDynamicClients(clientsData.map((l: any) => ({
            name: decodeHTML(l.title?.rendered || 'Client'),
            logo: l.featured_image_url || l._embedded?.['wp:featuredmedia']?.[0]?.source_url || assetUrl('/logo.png')
          })));
        }
      } catch (err) {
        console.error('Failed to fetch client logos:', err);
      }
    };

    fetchLatestData();
    fetchClients();
  }, []);

  const displayServices = dynamicServices;

  const [selectedLogoIndex, setSelectedLogoIndex] = useState<number | null>(null);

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
    setSelectedLogoIndex((prev) => (prev !== null ? (prev + 1) % gridLogos.length : null));
  };

  const prevLogo = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedLogoIndex((prev) => (prev !== null ? (prev - 1 + gridLogos.length) % gridLogos.length : null));
  };

  return (
    <>
      <SEO 
        title="Home"
        description="Transform your business with VM Softsys - Premium web development, mobile apps, and digital marketing services."
      />
      
      <HeroSlider />
      
      <div className="container">
        
        {/* Stats Section */}
        <section className={styles.statsSection}>
          <div className={styles.statsGrid}>
            {stats.map((s, i) => (
              <div key={i} className={styles.statCard}>
                <span className={styles.statValue}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Clients Section */}
        <section className={styles.clientsSection}>
          <div className={styles.sectionHeader} style={{ textAlign: 'center' }}>
            <span className={styles.tag}>Network</span>
            <h2 className={styles.sectionTitle}>Our Trusted Clients</h2>
          </div>
          
          <div className={styles.clientGrid}>
            {gridLogos.map((c, i) => (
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
                  src={assetUrl(gridLogos[selectedLogoIndex].logo)} 
                  alt={gridLogos[selectedLogoIndex].name} 
                  className={styles.lightboxImage}
                />
                <p className={styles.lightboxTitle}>{gridLogos[selectedLogoIndex].name}</p>
              </div>

              <button className={styles.navBtnNext} onClick={nextLogo}>&#10095;</button>
            </div>
          )}
        </section>

        {/* Services Section */}
        <section className={styles.services}>
          <div className={styles.sectionHeader}>
            <span className={styles.tag}>Expertise</span>
            <h2 className={styles.sectionTitle}>Our Services</h2>
          </div>
          {servicesLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '4rem 0', color: 'var(--primary-blue)' }}>
              <LuLoader size={40} className="animate-spin" />
            </div>
          ) : (
            <div className={styles.serviceCarouselWrapper}>
              <Swiper
                modules={[Autoplay, Pagination]}
                spaceBetween={20}
                slidesPerView={1}
                breakpoints={{
                  640: { slidesPerView: 2 },
                  1024: { slidesPerView: 3 },
                  1280: { slidesPerView: 4 }
                }}
                autoplay={{ delay: 3500, disableOnInteraction: false }}
                pagination={{ clickable: true }}
                className={styles.serviceSwiper}
              >
                {displayServices.map((s: any, i: number) => (
                  <SwiperSlide key={i} style={{ height: 'auto' }}>
                    <Link href={s.link || `/services/${s.slug}`} className={styles.serviceCard} prefetch={false} style={{ display: 'flex', flexDirection: 'column', height: '100%', marginBottom: '3rem', flex: 1 }}>
                      <div className={styles.serviceIcon}>
                        {typeof s.icon === 'string' && s.icon.startsWith('/') ? (
                          <img src={assetUrl(s.icon)} alt={s.title} width={64} height={64} />
                        ) : typeof s.icon === 'string' ? (
                          <DynamicIcon name={s.icon} size={48} />
                        ) : (
                          s.icon
                        )}
                      </div>
                      <h3>{s.title}</h3>
                      <p>{s.desc}</p>
                    </Link>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          )}
          <div className={styles.viewAllWrapper}>
             <Link href="/services" className="btn-brand" prefetch={false}>View All Services</Link>
          </div>
        </section>

        {/* Results Section */}
        <section className={styles.bannerSection}>
          <div className={styles.bannerGrid}>
            <div className={styles.bannerImage}>
              <img src={assetUrl("/assets/result-drive.png")} alt="Results Driven" />
            </div>
            <div className={styles.bannerText}>
              <h2>Result Driven Digital Marketing Agency in Bangalore</h2>
              <p>
                We are a Performance Marketing Agency focused on ROI and meaningful business growth. Our approach combines data-driven strategy with creative excellence to ensure your brand doesn't just get seen, but actually converts. We specialize in scaling businesses through measurable digital interventions.
              </p>
              <Link href="/contact" className="btn-brand" prefetch={false}>Get Strategy Call</Link>
            </div>
          </div>
        </section>

        {/* Google Sections */}
        <section className={`${styles.bannerSection} ${styles.reverse}`}>
          <div className={styles.bannerGrid}>
            <div className={styles.bannerText}>
              <h2>Why Google Loves VM Softsys</h2>
              <p>
                Our SEO techniques are built on the foundations of quality content, technical excellence, and white-hat practices. We understand Google's ever-evolving algorithms and optimize your presence to ensure sustainable Organic growth. From Mobile-first indexing to Core Web Vitals, we cover it all.
              </p>
              <Link href="/services/seo-agency-in-bangalore" className={styles['btn-brandSecondary']} prefetch={false}>SEO Solutions</Link>
            </div>
            <div className={styles.bannerImage}>
              <img src={assetUrl("/assets/why-google-love.jpeg")} alt="Google Love" />
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className={styles.testimonials}>
          <h2 className={styles.sectionTitle}>Client Success Stories</h2>
          <div className={styles.testimonialContainer}>
            <Swiper
              modules={[Autoplay, Pagination]}
              spaceBetween={30}
              slidesPerView={1}
              breakpoints={{
                768: { slidesPerView: 2 },
              }}
              autoplay={{ delay: 4000 }}
              pagination={{ clickable: true }}
              className={styles.testimonialSwiper}
            >
              <SwiperSlide>
                <div className={styles.testimonialCard}>
                  <div className={styles.testimonialHeader}>
                    <LuQuote className={styles.quoteIcon} size={40} />
                    <div className={styles.clientAvatar}>SV</div>
                  </div>
                  <p className={styles.testimonialText}>
                    "Within a short span of time, VM Softsys has got us the right kind of visibility amongst our target audience. The team is a bunch of young and passionate individuals who understand the brand’s ideology and philosophy. We are extremely happy with this young team."
                  </p>
                  <div className={styles.clientInfo}>
                    <div className={styles.clientDetails}>
                      <strong>Suchitra Vasudevan</strong>
                      <span>Creative Director</span>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
              <SwiperSlide>
                <div className={styles.testimonialCard}>
                  <div className={styles.testimonialHeader}>
                    <LuQuote className={styles.quoteIcon} size={40} />
                    <div className={styles.clientAvatar}>AH</div>
                  </div>
                  <p className={styles.testimonialText}>
                    "The team at VM Softsys helped us streamline our digital presence across multiple channels. Their expertise in SEO and PPC has consistently delivered high-quality leads. Very professional and results-oriented."
                  </p>
                  <div className={styles.clientInfo}>
                    <div className={styles.clientDetails}>
                      <strong>Apollo Hospitals</strong>
                      <span>Marketing Partner</span>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            </Swiper>
          </div>
        </section>

        {/* Why Choose Section (Intro with Form) */}
        <section className={styles.ctaSection}>
          <div className={styles.ctaGrid}>
            <div className={styles.ctaText}>
              <span className={styles.tag} style={{ color: 'rgba(255,255,255,0.7)' }}>Strategic Growth</span>
              <h2>Why Choose VM Softsys</h2>
              <h4>Persistent, Productive – Making Every Conversation Count</h4>
              <p>
                The world of technology is changing fast – And it’s changing you! The transition from traditional marketing techniques to Digital Marketing at a phenomenal pace is taking the world by a new surprise, every moment, every day. It’s imperative to keep pace with this rapid change and hence promoting your organization and its products or promoting your services, to reach the potential customer, at the speed of light, so to say! is the immediate need. We at VM Softsys are just waiting for an opportunity to help you do just that, gracefully and effectively.
              </p>
            </div>
            <div className={styles.ctaFormContainer}>
              <ProjectForm compact title="Start New Project With Us" />
            </div>
          </div>
        </section>

        {/* Blog Preview */}
        <section className={styles.blogPreview}>
          <div className={styles.sectionHeader}>
            <span className={styles.tag}>Knowledge Hub</span>
            <h2 className={styles.sectionTitle}>Latest Blogs</h2>
          </div>
          <div className={styles.blogGrid}>
            {(dynamicBlogs.length > 0 ? dynamicBlogs : fallbackBlogs).map((p, i) => (
              <div key={i} className={styles.blogCard}>
                <div className={styles.blogImageWrapper}>
                  <img src={assetUrl(p.image)} alt={p.title} className={styles.blogImage} />
                </div>
                <div className={styles.blogContent}>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                  <Link href={`/blog/${p.slug}`} className={styles.readMore} prefetch={false}>
                    Read Now <LuArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
          <div className={styles.viewAllWrapper}>
            <Link href="/blog" className="btn-brand" prefetch={false}>View All Blogs</Link>
          </div>
        </section>

        {/* Contact Section Preview */}
        <section className={styles.contactPreview}>
          <div className={styles.contactCard}>
            <div className={styles.contactInfo}>
              <h2>Ready to Start?</h2>
              <p>Get in touch with us for a free consultation.</p>
              <div className={styles.contactLinks}>
                <div className={styles.cItem}>
                  <LuMail size={20} /> 
                  <a href="mailto:contact@vmsoftsys.com" style={{color: 'inherit'}}>contact@vmsoftsys.com</a>
                </div>
                <div className={styles.cItem}>
                  <LuPhone size={20} /> 
                  <a href="tel:+919019543005" style={{color: 'inherit'}}>+91 90195 43005</a>
                </div>
              </div>
            </div>
            <Link href="/contact" className="btn-brand" prefetch={false}>Contact Us Now</Link>
          </div>
        </section>
      </div>
    </>
  );
}
