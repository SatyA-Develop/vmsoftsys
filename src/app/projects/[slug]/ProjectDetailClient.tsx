'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  LuArrowLeft, 
  LuCalendar, 
  LuChevronRight, 
  LuClock, 
  LuExternalLink, 
  LuLayers, 
  LuUser,
  LuTrophy,
  LuGlobe,
  LuCpu,
  LuLoader
} from 'react-icons/lu';
import { getProjectsJson, getProjectBySlug } from '@/lib/wordpress';
import { projects as staticProjects } from '@/data/projects';
import SEO from '@/components/SEO';
import { assetUrl } from '@/lib/paths';
import { decodeHTML, stripTags } from '@/lib/dom-utils';
import styles from './page.module.css';

// Shared decodeHTML utility used

export default function ProjectDetailClient({ slug }: { slug: string }) {
  const [project, setProject] = useState<any>(null);
  const [otherProjects, setOtherProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFoundState, setNotFoundState] = useState(false);

  useEffect(() => {
    async function fetchProject() {
      try {
        setLoading(true);
        // 1. Try standard WordPress Project CPT first (Live data)
        const wpProject = await getProjectBySlug(slug);
        const allJsonProjects = await getProjectsJson();
        
        if (wpProject) {
          // Map standard WP post to our Project format
          const mapped = {
            id: wpProject.id,
            title: wpProject.title.rendered,
            slug: wpProject.slug,
            short_description: wpProject.acf?.short_description || stripTags(wpProject.excerpt?.rendered || '').substring(0, 160),
            featured_image_url: wpProject._embedded?.['wp:featuredmedia']?.[0]?.source_url || '',
            category: wpProject.acf?.category || wpProject._embedded?.['wp:term']?.[0]?.[0]?.name || 'Portfolio',
            year: wpProject.acf?.year || new Date(wpProject.date).getFullYear().toString(),
            client: wpProject.acf?.client || 'Collaborative Project',
            challenge: wpProject.content.rendered, 
            solution: wpProject.acf?.solution || null,
            key_results: wpProject.acf?.key_results || null,
            technology_used: wpProject.acf?.technology_used || null,
            website_url: wpProject.acf?.website_url || null,
            time_taken: wpProject.acf?.time_taken || null
          };

          // If JSON has extra data, merge it (like specific design tweaks)
          const jsonMatch = Array.isArray(allJsonProjects) ? allJsonProjects.find((p: any) => p.slug === slug) : null;
          setProject(jsonMatch ? { ...jsonMatch, ...mapped } : mapped);
          
          if (Array.isArray(allJsonProjects)) {
            setOtherProjects(allJsonProjects.filter((p: any) => p.slug !== slug).slice(0, 5));
          }
        } else {
          // 2. Try Local Static Data (fallback for offline/dev)
          const staticMatch = staticProjects.find((p: any) => p.slug === slug);
          
          if (staticMatch) {
            const mapped = {
              ...staticMatch,
              short_description: staticMatch.shortDesc,
              featured_image_url: staticMatch.image,
              key_results: Object.values(staticMatch.results).join(', '),
              technology_used: staticMatch.technologies.join(', ')
            };
            setProject(mapped);
            setOtherProjects(staticProjects.filter((p: any) => p.slug !== slug).slice(0, 5));
          } else {
            // 3. Fallback to JSON storage if not in CPT or static
            const jsonFound = Array.isArray(allJsonProjects) ? allJsonProjects.find((p: any) => p.slug === slug) : null;
            if (jsonFound) {
              setProject(jsonFound);
              setOtherProjects(allJsonProjects.filter((p: any) => p.slug !== slug).slice(0, 5));
            } else {
              setNotFoundState(true);
            }
          }
        }
      } catch (error) {
        console.error('Failed to fetch project detail:', error);
        setNotFoundState(true);
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchProject();
    }
  }, [slug]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem', color: 'var(--text-secondary)' }}>
        <LuLoader size={40} className="animate-spin" />
        <p>Loading project details...</p>
      </div>
    );
  }

  if (notFoundState || !project) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', color: 'var(--text-secondary)', padding: '2rem' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--text-primary)' }}>Project Not Found</h1>
        <p style={{ fontSize: '1.2rem' }}>The project you&apos;re looking for doesn&apos;t exist or has been removed.</p>
        <Link href="/projects" className="btn-brand" prefetch={false}>
          <LuArrowLeft size={20} /> Back to Portfolio
        </Link>
      </div>
    );
  }

  return (
    <>
      <SEO 
        title={`${project.title} - Projects`}
        description={project.short_description}
      />

      <div className={styles.container}>
        {/* Breadcrumbs */}
        <div className={styles.breadcrumbs}>
          <Link href="/projects" prefetch={false}>Projects</Link>
          <LuChevronRight size={16} />
          <span>{decodeHTML(project.title)}</span>
        </div>

        {/* Hero */}
        <section className={styles.hero}>
          {project.category && <div className={styles.categoryBadge}>{project.category}</div>}
          <h1>{decodeHTML(project.title)}</h1>
          {project.short_description && <p className={styles.description}>{decodeHTML(project.short_description)}</p>}
          
          {project.featured_image_url && (
            <div className={styles.heroImage}>
              <img src={assetUrl(project.featured_image_url)} alt={project.title} />
            </div>
          )}
          
          <div className={styles.metaGrid}>
            {project.client && (
              <div className={styles.metaItem}>
                <LuUser size={20} />
                <div>
                  <label>Client</label>
                  <p>{project.client}</p>
                </div>
              </div>
            )}
            {project.year && (
              <div className={styles.metaItem}>
                <LuCalendar size={20} />
                <div>
                  <label>Year</label>
                  <p>{project.year}</p>
                </div>
              </div>
            )}
            {project.time_taken && (
              <div className={styles.metaItem}>
                <LuClock size={20} />
                <div>
                  <label>Time Taken</label>
                  <p>{project.time_taken}</p>
                </div>
              </div>
            )}
            {project.category && (
              <div className={styles.metaItem}>
                <LuLayers size={20} />
                <div>
                  <label>Category</label>
                  <p>{project.category}</p>
                </div>
              </div>
            )}
            {project.website_url && (
              <div className={styles.metaItem}>
                <LuGlobe size={20} />
                <div>
                  <label>Website</label>
                  <p>
                    <a href={project.website_url} target="_blank" rel="noopener noreferrer" style={{color: 'inherit'}}>
                      Visit Site <LuExternalLink size={12} style={{marginLeft: '4px'}} />
                    </a>
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Project Content */}
        <section className={styles.contentSection}>
          <div className={styles.mainContent}>
            {project.challenge && (
              <div className={styles.card}>
                <h2>{project.solution ? 'The Challenge' : 'Project Overview'}</h2>
                {project.challenge.includes('<') ? (
                  <div className={styles.wpBody} dangerouslySetInnerHTML={{ __html: project.challenge }} />
                ) : (
                  <p>{decodeHTML(project.challenge)}</p>
                )}
              </div>
            )}

            {project.solution && (
              <div className={styles.card}>
                <h2>Our Solution</h2>
                {project.solution.includes('<') ? (
                  <div className={styles.wpBody} dangerouslySetInnerHTML={{ __html: project.solution }} />
                ) : (
                  <p>{decodeHTML(project.solution)}</p>
                )}
              </div>
            )}

            {project.key_results && (
              <div className={styles.card}>
                <h2>Key Results</h2>
                {project.key_results.includes('<') ? (
                  <div className={styles.wpBody} dangerouslySetInnerHTML={{ __html: project.key_results }} />
                ) : (
                  <div className={styles.resultsGrid}>
                    {project.key_results.split(',').map((result: string, idx: number) => (
                      <div key={idx} className={styles.resultItem}>
                        <LuTrophy className={styles.trophyIcon} />
                        <span>{result.trim()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className={styles.sidebar}>
            {project.technology_used && (
              <div className={styles.sidebarCard}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <LuCpu size={20} /> Technologies
                </h3>
                <div className={styles.techTags}>
                  {project.technology_used.split(',').map((tech: string, idx: number) => (
                    <span key={idx} className={styles.techTag}>
                      {tech.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className={styles.sidebarCard}>
              <h3>Next Success Story?</h3>
              <p>Discuss your project with our expert team today.</p>
              <Link href="/contact" className="btn-brand" style={{width: '100%', justifyContent: 'center'}} prefetch={false}>
                Start a Project
              </Link>
            </div>

            {otherProjects.length > 0 && (
              <div className={styles.sidebarCard}>
                <h3>More Projects</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
                  {otherProjects.map((p: any) => (
                    <Link 
                      key={p.slug} 
                      href={`/projects/${p.slug}`}
                      className={styles.otherProjectLink}
                      prefetch={false}
                    >
                      <LuChevronRight size={16} />
                      {p.title}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </section>

        {/* Back Container */}
        <section className={styles.relatedSection}>
          <div className={styles.relatedGrid}>
            <div className={styles.backContainer}>
              <Link href="/projects" className={styles.backLink} prefetch={false}>
                <LuArrowLeft size={20} />
                Back to Portfolio
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
