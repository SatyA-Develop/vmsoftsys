'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  LuArrowLeft, LuCalendar, LuClock, LuUser, LuChevronRight, 
  LuShare2, LuFacebook, LuTwitter, LuLinkedin, 
  LuSearch, LuTrendingUp, LuMessageSquare, LuLoader
} from 'react-icons/lu';
import { getRecentPosts, blogPosts } from '@/data/blog';
import { getPostBySlug as getWpPostBySlug } from '@/lib/wordpress';
import SEO from '@/components/SEO';
import { assetUrl } from '@/lib/paths';
import { decodeHTML, getCleanExcerpt } from '@/lib/dom-utils';
import styles from './page.module.css';

export default function BlogDetailClient({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const sanitizeContent = (content: string) => {
    return content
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
      .replace(/<a[^>]*>\s*ENQUIRE NOW\s*<\/a>/gi, '')
      .replace(/<p>\s*<\/p>/g, '')
      .replace(/<div[^>]*>\s*<\/div>/g, '');
  };

  useEffect(() => {
    if (!slug) return;

    const fetchData = async () => {
      try {
        const wpPost = await getWpPostBySlug(slug);
        if (wpPost) {
          setPost({
            id: wpPost.id,
            title: decodeHTML(wpPost.title.rendered),
            slug: wpPost.slug,
            excerpt: getCleanExcerpt(wpPost.excerpt?.rendered || '', 150),
            content: sanitizeContent(wpPost.content.rendered),
            author: wpPost._embedded?.author?.[0]?.name || 'VM SoftSys',
            date: new Date(wpPost.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            category: decodeHTML(wpPost._embedded?.['wp:term']?.[0]?.[0]?.name || 'Technology'),
            readTime: '5 min read',
            image: wpPost._embedded?.['wp:featuredmedia']?.[0]?.source_url || assetUrl('/images/blog-placeholder.jpg'),
          });
        } else {
          // 2. Try static fallback
          const staticPost = blogPosts.find(p => p.slug === slug);
          if (staticPost) {
            setPost({
              ...staticPost,
              image: staticPost.image || assetUrl('/images/blog-placeholder.jpg'),
            });
          }
        }
      } catch (err: any) {
        console.error(`Failed to fetch wp post by slug "${slug}":`, err.message);
        // Try static fallback on error too
        const staticPost = blogPosts.find(p => p.slug === slug);
        if (staticPost) {
          setPost({
            ...staticPost,
            image: staticPost.image || assetUrl('/images/blog-placeholder.jpg'),
          });
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  const recentPosts = getRecentPosts(4).filter(p => p.slug !== slug);
  const categories = Array.from(new Set(blogPosts.map(p => p.category)));

  if (loading) {
    return (
      <div className={styles.container} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <LuLoader size={48} className="animate-spin" style={{ color: 'var(--primary-blue)' }} />
      </div>
    );
  }

  if (!post) {
    return (
      <div className={styles.container} style={{ padding: '10rem 2rem', textAlign: 'center' }}>
        <h2>Post Not Found</h2>
        <Link href="/blog" className="btn-brand mt-4" prefetch={false}>Back to Blog</Link>
      </div>
    );
  }

  return (
    <>
      <SEO 
        title={`${post.title} - Blog`}
        description={post.excerpt}
      />

      <div className={styles.container}>
        <div className={styles.layout}>
          {/* Main Content */}
          <main className={styles.mainContent}>
            {/* Breadcrumbs */}
            <div className={styles.breadcrumbs}>
              <Link href="/blog" prefetch={false}>Blog</Link>
              <LuChevronRight size={16} />
              <span>{post.category}</span>
            </div>

            <article className={styles.article}>
              <header className={styles.header}>
                <div className={styles.categoryBadge}>{post.category}</div>
                <h1>{post.title}</h1>
                <div className={styles.meta}>
                  <div className={styles.metaItem}>
                    <LuUser size={18} />
                    <span>{post.author}</span>
                  </div>
                  <div className={styles.metaItem}>
                    <LuCalendar size={18} />
                    <span>{post.date}</span>
                  </div>
                  <div className={styles.metaItem}>
                    <LuClock size={18} />
                    <span>{post.readTime}</span>
                  </div>
                </div>
              </header>

              <div className={styles.content}>
                <p className={styles.excerpt}>{post.excerpt}</p>
                <div className={styles.body}>
                  <div dangerouslySetInnerHTML={{ __html: post.content }} />
                </div>
              </div>

              <footer className={styles.footer}>
                <div className={styles.share}>
                  <span>Share this post:</span>
                  <div className={styles.shareIcons}>
                    <button aria-label="Share on Facebook"><LuFacebook size={20} /></button>
                    <button aria-label="Share on Twitter"><LuTwitter size={20} /></button>
                    <button aria-label="Share on LinkedIn"><LuLinkedin size={20} /></button>
                  </div>
                </div>
                
                <div className={styles.backContainer}>
                  <Link href="/blog" className={styles.backLink} prefetch={false}>
                    <LuArrowLeft size={20} />
                    Back to All Posts
                  </Link>
                </div>
              </footer>
            </article>

            {/* Newsletter Promo */}
            <section className={styles.newsletterSection}>
              <div className={styles.newsletterCard}>
                <h3>Ready to take the next step?</h3>
                <p>Our experts are here to help you implement the latest strategies in {post.category.toLowerCase()}.</p>
                <Link href="/contact" className="btn-brand" prefetch={false}>Get a Free Consultation</Link>
              </div>
            </section>
          </main>

          {/* Sidebar */}
          <aside className={styles.sidebar}>
            {/* Search */}
            <div className={`${styles.sidebarWidget} glass`}>
              <h3 className={styles.widgetTitle}>Search Insights</h3>
              <div className={styles.searchWrapper}>
                <input type="text" placeholder="Search articles..." />
                <button><LuSearch size={18} /></button>
              </div>
            </div>

            {/* Recently Published */}
            <div className={`${styles.sidebarWidget} glass`}>
              <h3 className={styles.widgetTitle}>
                <LuTrendingUp size={20} />
                Recent Insights
              </h3>
              <div className={styles.recentList}>
                {recentPosts.map((rp) => (
                  <Link href={`/blog/${rp.slug}`} key={rp.id} className={styles.recentItem} prefetch={false}>
                    <div className={styles.recentInfo}>
                      <h4>{rp.title}</h4>
                      <span>{rp.date}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Topics */}
            <div className={`${styles.sidebarWidget} glass`}>
              <h3 className={styles.widgetTitle}>Topics</h3>
              <div className={styles.categoryList}>
                {categories.map((cat) => (
                  <Link href={`/blog?category=${cat}`} key={cat} className={styles.categoryItem} prefetch={false}>
                    {cat}
                    <LuChevronRight size={14} />
                  </Link>
                ))}
              </div>
            </div>

            {/* CTA Widget */}
            <div className={`${styles.sidebarWidget} ${styles.ctaWidget}`}>
              <div className={styles.ctaIcon}>
                <LuMessageSquare size={32} />
              </div>
              <h4>Need Expert Advice?</h4>
              <p>Schedule a call with our technical consultants today.</p>
              <Link href="/contact" className="btn-brand" prefetch={false}>Book a Call</Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
