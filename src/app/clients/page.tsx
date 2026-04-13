'use client';

import React, { useEffect, useState } from 'react';
import SEO from '@/components/SEO';
import { getClientLogos } from '@/lib/wordpress';
import { assetUrl } from '@/lib/paths';
import styles from './page.module.css';

const staticLogos = [
  { name: 'Apollo', src: assetUrl('/assets/logo/Apollo-logos.png') },
  { name: 'HCG', src: assetUrl('/assets/logo/HCG-Logo.png') },
  { name: 'Dhee', src: assetUrl('/assets/logo/dhee-logo-client.png') },
  { name: 'Inlingua', src: assetUrl('/assets/logo/inlingua-client.png') },
  { name: 'SV Bhavana', src: assetUrl('/assets/logo/svbhavana-client-logo.png') },
  { name: 'Trustwell', src: assetUrl('/assets/logo/trustwell-hospitals-logo-client.png') },
  { name: 'Vega Express', src: assetUrl('/assets/logo/vegaexpress-logo-client.png') },
];

export default function ClientsPage() {
  const [logos, setLogos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLogoIndex, setSelectedLogoIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchLogos = async () => {
      try {
        const data = await getClientLogos();
        console.log('Client Logos API Data:', data);
        if (data && data.length > 0) {
          setLogos(data.map((l: any) => ({
             name: l.title?.rendered || 'Client',
             src: l.featured_image_url || l._embedded?.['wp:featuredmedia']?.[0]?.source_url || assetUrl('/logo.png')
          })));
        } else {
          setLogos(staticLogos);
        }
      } catch (error) {
        console.error('Failed to fetch logos:', error);
        setLogos(staticLogos);
      } finally {
        setLoading(false);
      }
    };
    fetchLogos();
  }, []);

  const openLightbox = (index: number) => {
    setSelectedLogoIndex(index);
    document.body.style.overflow = 'hidden'; // Stop scrolling
  };

  const closeLightbox = () => {
    setSelectedLogoIndex(null);
    document.body.style.overflow = 'auto'; // Restore scrolling
  };

  const nextLogo = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedLogoIndex((prev) => (prev !== null ? (prev + 1) % logos.length : null));
  };

  const prevLogo = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedLogoIndex((prev) => (prev !== null ? (prev - 1 + logos.length) % logos.length : null));
  };

  return (
    <>
      <SEO 
        title="Our Clients - VM SoftSys"
        description="We are proud to work with some of the industry leaders and fast-growing organizations."
      />

      <main className={styles.container}>
        {/* Decorative Background */}
        <div className={`${styles.bgCircle} ${styles.bgCircle1}`}></div>
        <div className={`${styles.bgCircle} ${styles.bgCircle2}`}></div>

        <section className={styles.hero}>
          <span className={styles.badge}>Our Ecosystem</span>
          <h1>Our Valued Clients</h1>
          <p>Building long-term partnerships through excellence, innovation, and unwavering commitment to success.</p>
        </section>

        <section className={styles.content}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '4rem' }}>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue mx-auto"></div>
            </div>
          ) : (
            <>
              <h2 className={styles.sectionTitle}>Trusted by Industry Leaders</h2>
              <div className={styles.clientGrid}>
                {logos.map((logo, index) => (
                  <div 
                    key={`${logo.name}-${index}`} 
                    className={styles.clientCard}
                    onClick={() => openLightbox(index)}
                  >
                    <img 
                      src={logo.src} 
                      alt={`${logo.name} Logo`} 
                      className={styles.clientImage}
                    />
                  </div>
                ))}
              </div>

              {/* Added Stats Section for extra impact */}
              <div className={styles.stats}>
                <div className={styles.statItem}>
                  <h2>50+</h2>
                  <p>Global Clients</p>
                </div>
                <div className={styles.statItem}>
                  <h2>95%</h2>
                  <p>Client Retention</p>
                </div>
                <div className={styles.statItem}>
                  <h2>100+</h2>
                  <p>Projects Delivered</p>
                </div>
                <div className={styles.statItem}>
                  <h2>10k+</h2>
                  <p>Daily End Users</p>
                </div>
              </div>
            </>
          )}
        </section>

        {/* Lightbox Carousel */}
        {selectedLogoIndex !== null && (
          <div className={styles.lightbox} onClick={closeLightbox}>
            <button className={styles.closeBtn} onClick={closeLightbox}>&times;</button>
            <button className={styles.navBtnPrev} onClick={prevLogo}>&#10094;</button>
            
            <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
              <img 
                src={logos[selectedLogoIndex].src} 
                alt={logos[selectedLogoIndex].name} 
                className={styles.lightboxImage}
              />
              <p className={styles.lightboxTitle}>{logos[selectedLogoIndex].name}</p>
            </div>

            <button className={styles.navBtnNext} onClick={nextLogo}>&#10095;</button>
          </div>
        )}
      </main>
    </>
  );
}
