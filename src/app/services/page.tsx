'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  LuArrowRight, LuCircleCheck, LuSearch, LuSettings, 
  LuMonitor, LuRocket, LuChartBar, LuUsers, LuGlobe, LuLoader, LuCircleAlert
} from 'react-icons/lu';
import * as Icons from 'react-icons/lu';
import { useToast } from '@/components/ui/Toast';
import { services as hardcodedServices } from '@/data/services';
import { getServices } from '@/lib/wordpress';
import SEO from '@/components/SEO';
import { assetUrl } from '@/lib/paths';
import styles from './page.module.css';

const DynamicIcon = ({ name, className }: { name: string, className?: string }) => {
  const iconKey = `Lu${name}`;
  const IconComponent = (Icons as any)[iconKey];
  if (!IconComponent) return <span>{name}</span>; // Fallback to name/emoji
  return <IconComponent className={className} />;
};

import { decodeHTML, getCleanExcerpt } from '@/lib/dom-utils';

export default function ServicesPage() {
  const { showToast } = useToast();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const wpServices = await getServices();
        if (wpServices && wpServices.length > 0) {
          const formatted = wpServices.map((s: any) => {
            const staticMatch = hardcodedServices.find((h) => h.slug === s.slug);
            return {
              id: s.id,
              title: decodeHTML(s.title.rendered),
              slug: s.slug,
              shortDesc: getCleanExcerpt(s.excerpt?.rendered || '', 120),
              icon: staticMatch?.icon || s.acf?.icon || 'Settings',
              features: s.acf?.features || []
            };
          });
          setServices(formatted);
        } else {
          // Fallback to static if no WP services
          setServices(hardcodedServices.map(s => ({
            id: s.slug,
            title: s.title,
            slug: s.slug,
            shortDesc: s.desc,
            icon: s.icon,
            features: s.features || []
          })));
        }
      } catch (err) {
        console.error('Failed to fetch services:', err);
        setServices(hardcodedServices.map(s => ({
          id: s.slug,
          title: s.title,
          slug: s.slug,
          shortDesc: s.desc,
          icon: s.icon,
          features: s.features || []
        })));
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const displayServices = services;

  const process = [
    { title: 'Discovery', icon: <LuSearch />, desc: 'We analyze your business needs and market trends.' },
    { title: 'Strategy', icon: <LuSettings />, desc: 'Developing a comprehensive roadmap for success.' },
    { title: 'Execution', icon: <LuMonitor />, desc: 'High-quality development and constant feedback.' },
    { title: 'Launch', icon: <LuRocket />, desc: 'Deploying your product to the world with full support.' },
  ];

  return (
    <>
      <SEO 
        title="Our Services"
        description="Comprehensive digital solutions including web development, mobile apps, digital marketing, cloud solutions, UI/UX design, and SEO services."
      />

      <div className="container">
        {/* Hero */}
        <section className={styles.hero}>
          <h1>Tailored Digital <span className="gradient-text">Solutions</span></h1>
          <p className={styles.heroSubtitle}>
            From startups to enterprises, we deliver excellence at every stage of the digital journey.
          </p>
        </section>

        {/* Services Grid */}
        <section className={styles.services}>
          {loading ? (
            <div style={{width:'100%', display:'flex', justifyContent:'center', alignItems:'center',flexDirection:'column', columnGap:'10px'}} className={styles.loadingState}>
              <LuLoader size={40} className="animate-spin" />
              <p>Discovering our solutions...</p>
            </div>
          ) : (
            <div className={styles.serviceGrid}>
              {displayServices.map((service) => (
                <Link 
                  href={service.link || `/services/${service.slug}`} 
                  key={service.id}
                  className={styles.serviceCard}
                  prefetch={false}
                >
                  <div className={styles.serviceIcon}>
                    {typeof service.icon === 'string' && service.icon.startsWith('/') ? (
                      <img src={assetUrl(service.icon)} alt={service.title} width={48} height={48} />
                    ) : typeof service.icon === 'string' ? (
                      <DynamicIcon name={service.icon} />
                    ) : (
                      service.icon
                    )}
                  </div>
                  <h2 dangerouslySetInnerHTML={{ __html: service.title }}></h2>
                  <p className={styles.shortDesc}>{service.shortDesc}</p>
                  
                  {service.features && service.features.length > 0 && (
                    <div className={styles.features}>
                      {service.features.slice(0, 3).map((feature: any, idx: number) => (
                        <div key={idx} className={styles.fItem}>
                          <LuCircleCheck size={14} className={styles.check} />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  )}
  
                  <div className={styles.cardFooter}>
                    <span className={styles.serviceLink}>
                      Explore <LuArrowRight size={16} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Our Process */}
        <section className={styles.process}>
          <h2 className={styles.sectionTitle}>Our Proven Process</h2>
          <div className={styles.processGrid}>
            {process.map((p, i) => (
              <div key={i} className={styles.processCard}>
                <div className={styles.pIcon}>{p.icon}</div>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
                {i < process.length - 1 && <div className={styles.connector}><LuArrowRight /></div>}
              </div>
            ))}
          </div>
        </section>

        {/* Why Choose Us */}
        <section className={styles.whyUs}>
          <div className={styles.whyContent}>
            <div className={styles.whyText}>
              <h2>Why Partner With Us?</h2>
              <ul className={styles.benefits}>
                <li>
                  <LuChartBar className={styles.bIcon} />
                  <div>
                    <h4>Data-Driven Results</h4>
                    <p>We use analytics to drive every decision and optimization.</p>
                  </div>
                </li>
                <li>
                  <LuUsers className={styles.bIcon} />
                  <div>
                    <h4>Dedicated Teams</h4>
                    <p>Experts focused solely on your project success.</p>
                  </div>
                </li>
                <li>
                  <LuGlobe className={styles.bIcon} />
                  <div>
                    <h4>Global Standards</h4>
                    <p>Adhering to international quality and security protocols.</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className={styles.whyImage}>
              <div className={styles.clientsStat}>
                <span>250+</span>
                <p>Global Clients</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className={styles.hero}>
          <h2>Ready to Launch Your Next Big Idea?</h2>
          <p className={styles.heroSubtitle} style={{ marginBottom: '2.5rem' }}>
            Let's collaborate to build something extraordinary.
          </p>
          <Link href="/contact" className="btn-brand btn-large" prefetch={false}>
            Discuss Your Project
            <LuArrowRight size={24} />
          </Link>
        </section>
      </div>
    </>
  );
}
