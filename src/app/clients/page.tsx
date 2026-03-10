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

  useEffect(() => {
    const fetchLogos = async () => {
      try {
        const data = await getClientLogos();
        if (data && data.length > 0) {
          setLogos(data.map((l: any) => ({
             name: l.title.rendered,
             src: l._embedded?.['wp:featuredmedia']?.[0]?.source_url || assetUrl('/logo.png')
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

  return (
    <>
      <SEO 
        title="Our Clients - VM SoftSys"
        description="We are proud to work with some of the industry leaders and fast-growing organizations."
      />

      <main className={styles.container}>
        <section className={styles.hero}>
          <h1>Our Valued Clients</h1>
          <p>Building long-term partnerships through excellence, innovation, and unwavering commitment to success.</p>
        </section>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue mx-auto"></div>
          </div>
        ) : (
          <>
            <section className={styles.topRow}>
              {logos.length > 0 && (
                <div className={styles.featuredCard}>
                  <img 
                    src={logos[0].src} 
                    alt={`${logos[0].name} Logo`} 
                    className={styles.clientImageFeatured}
                  />
                </div>
              )}
            </section>

            <section className={styles.topRow}>
              <div className={styles.featuredCard}>
                <img 
                  src={assetUrl("/assets/logo/clients-logo.png")} 
                  alt="Our Clients" 
                  className={styles.clientImageFeatured}
                />
              </div>
            </section>

            <section className={styles.clientGrid}>
              {logos.slice(1).map((logo, index) => (
                <div key={`${logo.name}-${index}`} className={styles.clientCard}>
                  <img 
                    src={logo.src} 
                    alt={`${logo.name} Logo`} 
                    className={styles.clientImage}
                  />
                </div>
              ))}
            </section>
          </>
        )}
      </main>
    </>
  );
}
