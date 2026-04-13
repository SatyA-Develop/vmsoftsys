'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { LuArrowRight, LuCalendar, LuUser, LuClock, LuSearch } from 'react-icons/lu';
import { assetUrl } from '@/lib/paths';
import { getPosts } from '@/lib/wordpress';
import SEO from '@/components/SEO';
import PageLoader from '@/components/ui/PageLoader';
import styles from './page.module.css';

import { decodeHTML, getCleanExcerpt } from '@/lib/dom-utils';

export default function BlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchDynamicPosts() {
      try {
        const wpPosts = await getPosts();
        if (wpPosts && wpPosts.length > 0) {
          const formattedPosts = wpPosts.map((p: any) => ({
            id: p.id,
            title: decodeHTML(p.title.rendered),
            slug: p.slug,
            excerpt: getCleanExcerpt(p.excerpt?.rendered || '', 150),
            content: p.content.rendered,
            author: p._embedded?.author?.[0]?.name || 'VM SoftSys',
            date: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            category: decodeHTML(p._embedded?.['wp:term']?.[0]?.[0]?.name || 'Technology'),
            readTime: '5 min read',
            image: p._embedded?.['wp:featuredmedia']?.[0]?.source_url || assetUrl('/images/blog-placeholder.jpg'),
          }));
          setPosts(formattedPosts);
        }
      } catch (error) {
        console.error('Failed to fetch WordPress posts', error);
      } finally {
        setTimeout(() => setIsLoading(false), 800);
      }
    }
    fetchDynamicPosts();
  }, []);

  return (
    <>
      <SEO 
        title="Our Blog - VM SoftSys"
        description="Stay updated with the latest trends in technology, development, and digital marketing from the best agency in Bangalore."
      />

      <PageLoader isLoading={isLoading} />

      <div className={styles.container}>
        {/* Hero */}
        <section className={styles.hero}>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Our <span className="gradient-text">Insights</span>
          </motion.h1>
          <motion.p 
            className={styles.heroSubtitle}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Exploring the intersection of creativity, technology, and marketing excellence.
          </motion.p>
        </section>

        {/* Blog Grid */}
        <section className={styles.blogSection}>
          <div className={styles.blogGrid}>
            {posts.length === 0 && !isLoading ? (
              <div style={{ textAlign: 'center', gridColumn: '1 / -1', padding: '4rem 0' }}>
                <h3 style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}>No posts found.</h3>
                <p>Check back later for new insights.</p>
              </div>
            ) : (
              posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Link href={`/blog/${post.slug}`} className={styles.blogCard} prefetch={false}>
                    <div className={styles.imageWrapper}>
                      <img 
                        src={assetUrl(post.image || '/images/blog-placeholder.jpg')} 
                        alt={post.title} 
                        className={styles.cardImage}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          if (target.src.indexOf('blog-placeholder.jpg') === -1) {
                            target.src = assetUrl('/images/blog-placeholder.jpg');
                          } else {
                            // If even the placeholder fails, stop the loop by clearing the src or using a data URI
                            target.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIHZpZXdCb3g9IjAgMCAxIDEiPjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNjY2MiLz48L3N2Zz4=';
                            target.onerror = null;
                          }
                        }}
                      />
                      <div className={styles.categoryBadge}>{post.category}</div>
                    </div>
                    <div className={styles.content}>
                      <div className={styles.meta}>
                        <div className={styles.metaItem}>
                          <LuCalendar size={14} />
                          <span>{post.date}</span>
                        </div>
                        <div className={styles.metaItem}>
                          <LuClock size={14} />
                          <span>{post.readTime}</span>
                        </div>
                      </div>
                      <h2>{decodeHTML(post.title)}</h2>
                      <p>{post.excerpt}</p>
                      <div className={styles.author}>
                        <LuUser size={16} />
                        <span>{post.author}</span>
                      </div>
                      <span className={styles.readMore}>
                        Read Article <LuArrowRight size={16} />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))
            )}
          </div>
        </section>

        {/* CTA */}
        <section className={styles.cta}>
          <div className={styles.ctaCard}>
            <h2>Never Miss an Update</h2>
            <p>Join our newsletter and get the latest digital insights delivered straight to your inbox.</p>
            <div className={styles.newsletter}>
              <input type="email" placeholder="Your best email address" />
              <button className="btn-brand">Join the Circle</button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

