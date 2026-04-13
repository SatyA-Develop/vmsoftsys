'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { LuArrowRight, LuExternalLink, LuFilter, LuLoader, LuFolderOpen } from 'react-icons/lu';
import { getProjectsJson, getProjects } from '@/lib/wordpress';
import SEO from '@/components/SEO';
import { assetUrl } from '@/lib/paths';
import { decodeHTML, stripTags } from '@/lib/dom-utils';
import styles from './page.module.css';

// Shared decodeHTML utility used

export default function ProjectsPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>(['All']);

  useEffect(() => {
    async function fetchAllProjects() {
      try {
        setLoading(true);
        const [jsonProjects, wpProjects] = await Promise.all([
          getProjectsJson(),
          getProjects()
        ]);

        const formattedWp = Array.isArray(wpProjects) ? wpProjects.map((p: any) => ({
          id: p.id,
          title: decodeHTML(p.title.rendered),
          slug: p.slug,
          short_description: decodeHTML(p.acf?.short_description || stripTags(p.excerpt?.rendered || '').substring(0, 150)),
          featured_image_url: p._embedded?.['wp:featuredmedia']?.[0]?.source_url || '',
          category: decodeHTML(p.acf?.category || p._embedded?.['wp:term']?.[0]?.[0]?.name || 'Portfolio'),
          year: p.acf?.year || new Date(p.date).getFullYear().toString(),
          technology_used: decodeHTML(p.acf?.technology_used || ''),
          time_taken: p.acf?.time_taken || ''
        })) : [];

        const combined = [...(Array.isArray(jsonProjects) ? jsonProjects : []), ...formattedWp];
        
        // Deduplicate by slug
        const unique = Array.from(new Map(combined.map(p => [p.slug, p])).values());

        setProjects(unique);
        
        // Extract categories
        const uniqueCats = Array.from(new Set(unique.map((p: any) => p.category)))
          .filter(Boolean)
          .sort();
        setCategories(['All', ...uniqueCats]);
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchAllProjects();
  }, []);

  const filteredProjects = activeCategory === 'All' 
    ? projects 
    : projects.filter(project => project.category?.toLowerCase() === activeCategory.toLowerCase());

  return (
    <>
      <SEO 
        title="Our Projects"
        description="Explore our portfolio of successful digital transformations. We deliver high-impact solutions across various industries."
      />

      <div className={styles.container}>
        {/* Hero */}
        <section className={styles.hero}>
          <h1>Our <span className="gradient-text">Portfolio</span></h1>
          <p className={styles.heroSubtitle}>
            A showcase of our recent work and digital success stories
          </p>
        </section>

        {/* Filters */}
        {categories.length > 1 && (
          <section className={styles.filtersSection}>
            <div className={styles.filterContainer}>
              <div className={styles.filterLabel}>
                <LuFilter size={20} />
                <span>Filter by:</span>
              </div>
              <div className={styles.filterButtons}>
                {categories.map(category => (
                  <button
                    key={category}
                    className={`${styles.filterBtn} ${activeCategory === category ? styles.active : ''}`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Projects Grid */}
        <section className={styles.projects}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
              <LuLoader size={40} style={{margin:'auto'}} className="animate-spin" />
              <p style={{ marginTop: '1rem' }}>Fetching our success stories...</p>
            </div>
          ) : projects.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '5rem 2rem', color: 'var(--text-secondary)' }}>
              <LuFolderOpen size={60} style={{margin:'auto', marginBottom: '1.5rem', opacity: 0.4 }} />
              <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>No Projects Yet</h2>
              <p style={{ fontSize: '1.1rem', maxWidth: '500px', margin: '0 auto' }}>Projects will be added soon.</p>
            </div>
          ) : (
            <div className={styles.projectGrid}>
              {filteredProjects.length > 0 ? filteredProjects.map((project, idx) => (
                <Link 
                  href={`/projects/${project.slug}`} 
                  key={project.slug || idx}
                  className={styles.projectCard}
                  prefetch={false}
                >
                  <div className={styles.imageWrapper}>
                    {project.featured_image_url ? (
                      <img src={assetUrl(project.featured_image_url)} alt={project.title} className={styles.cardImage} />
                    ) : (
                      <div className={styles.placeholderImg}>
                        <span>{project.category || 'Project'}</span>
                      </div>
                    )}
                    <div className={styles.overlay}>
                      <LuExternalLink size={32} />
                    </div>
                  </div>
                  
                  <div className={styles.projectInfo}>
                    <div className={styles.cardHeader}>
                      {project.category && <span className={styles.category}>{project.category}</span>}
                      {project.year && <span className={styles.year}>{project.year}</span>}
                    </div>
                    {project.title && <h2>{decodeHTML(project.title)}</h2>}
                    {project.short_description && <p>{decodeHTML(project.short_description)}</p>}
                    
                    {project.technology_used && (
                      <div className={styles.technologies}>
                        {project.technology_used.split(',').slice(0, 3).map((tech: string, i: number) => (
                          <span key={i} className={styles.techTag}>{tech.trim()}</span>
                        ))}
                        {project.technology_used.split(',').length > 3 && (
                          <span className={styles.techTag}>+{project.technology_used.split(',').length - 3}</span>
                        )}
                      </div>
                    )}

                    <span className={styles.viewLink}>
                      View Case Study <LuArrowRight size={16} />
                    </span>
                  </div>
                </Link>
              )) : (
                <div style={{ textAlign: 'center', gridColumn: '1/-1', padding: '3rem', color: 'var(--text-secondary)' }}>
                    No projects found for this category.
                </div>
              )}
            </div>
          )}
        </section>

        {/* CTA */}
        <section className={styles.cta}>
          <h2>Have a Project in Mind?</h2>
          <p>Let's collaborate to build your next digital masterpiece</p>
          <Link href="/contact" className="btn-brand btn-large" prefetch={false}>
            Start a Conversation
            <LuArrowRight size={24} />
          </Link>
        </section>
      </div>
    </>
  );
}
