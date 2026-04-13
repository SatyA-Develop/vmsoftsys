'use client';

import Image from 'next/image';
import Link from 'next/link';
import { 
  LuTarget, LuUsers, LuAward, LuTrendingUp, LuCircleCheck, LuArrowRight,
  LuHistory as LuHistoryIcon, LuMessageSquare, LuCircleHelp, LuStar, LuShieldCheck,
  LuEye, LuGem
} from 'react-icons/lu';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTeamMembers } from '@/lib/wordpress';
import SEO from '@/components/SEO';
import { assetUrl } from '@/lib/paths';
import { decodeHTML } from '@/lib/dom-utils';
import styles from './page.module.css';

interface TeamMember {
  id: number;
  name: string;
  role: string;
  bio: string;
  image?: string | null;
  expertise?: string[];
}

export default function AboutPage() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const wpTeam = await getTeamMembers();
        if (Array.isArray(wpTeam)) {
          const formattedTeam = wpTeam.map((m: any) => ({
            id: m.id,
            name: decodeHTML(m.title.rendered),
            role: decodeHTML(m.excerpt?.rendered?.replace(/<[^>]*>?/gm, '') || 'Team Member'),
            bio: decodeHTML(m.content?.rendered?.replace(/<[^>]*>?/gm, '') || ''),
            image: m._embedded?.['wp:featuredmedia']?.[0]?.source_url || null,
            expertise: []
          }));
          setTeam(formattedTeam);
        }
      } catch (err) {
        console.error('Failed to fetch team from WordPress:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, []);

  const staggerTransition = { staggerChildren: 0.1 };

  const itemVariants = {
    hidden: { opacity: 1, y: 0 },
    visible: { opacity: 1, y: 0 }
  };

  // The CEO will now explicitly remain within the 'experts' array as requested
  const experts = team;

  return (
    <>
      <SEO 
        title="About Us"
        description="Learn about VM Softsys - Best Digital Marketing Agency in Bangalore providing SEO, SEM, and Web Development."
      />

      <div className={styles.aboutWrapper}>
        {/* Dynamic Hero Section */}
        <section className={styles.heroSection}>
          <div className={styles.heroBackground}>
            <Image 
              src={assetUrl("/assets/banner-about.png")} 
              alt="About Us" 
              fill 
              className="object-cover"
              priority
            />
            <div className={styles.overlay}></div>
          </div>
          <motion.div 
            className={styles.heroContent}
            initial={{ opacity: 0.1, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <span className={styles.tag}>Welcome to VM Softsys</span>
            <h1>ABOUT <span className="gradient-text">US</span></h1>
            <p className={styles.heroSubtitle}>
              Providing high-quality digital marketing solutions at affordable prices since April 13, 2021.
            </p>
          </motion.div>
        </section>

        {/* Story Section */}
        <section className={styles.story}>
          <div className={styles.storyContent}>
            <div className={styles.storyText}>
              <h2>Best Digital Marketing Agency in Bangalore</h2>
              <p>Founded on April 13, 2021, VM Softsys is dedicated to providing high-quality digital marketing solutions (SEO, Social Media Management, Content Writing, PPC, and Website Development) at affordable prices. We focus on on-time delivery and results-driven strategies to enhance online presence and maximize digital potential.</p>
              <p>The world of technology is changing fast – And it’s changing you! The transition from traditional marketing techniques to Digital Marketing at a phenomenal pace is taking the world by a new surprise. We at VM Softsys are here to help you navigate this change gracefully and effectively.</p>
            </div>
            <div className={styles.storyImage}>
               <Image 
                src={assetUrl("/assets/welcome-vm.png")} 
                alt="About VM Softsys" 
                width={600} 
                height={400} 
                className={styles.mainImg}
               />
               <div className={styles.experienceCard}>
                <span>3+</span>
                <p>Years of Digital Excellence</p>
              </div>
            </div>
          </div>
        </section>

        {/* Mission & Vision & Values */}
        <section className={styles.missionVision}>
          <div className={styles.mvCard}>
            <div className={styles.mvIcon}>
              <LuTarget size={48} />
            </div>
            <h3>Our Mission</h3>
            <p>To provide personalized marketing solutions that align with business goals, ensuring maximum ROI and a creative edge in the market.</p>
          </div>
          <div className={styles.mvCard}>
            <div className={styles.mvIcon}>
              <LuTrendingUp size={48} />
            </div>
            <h3>Our Vision</h3>
            <p>To be the most trusted partner for businesses looking to scale their digital presence through innovation and data-driven strategies.</p>
          </div>
          <div className={styles.mvCard}>
            <div className={styles.mvIcon}>
              <LuAward size={48} />
            </div>
            <h3>Our Values</h3>
            <p>Transparency, Integrity, and Excellence in every project we undertake to drive business growth.</p>
          </div>
        </section>

        {/* Reason of Our Success */}
        <section className={styles.reasonBanner}>
          <div className="container">
            <motion.h2 
              className={styles.reasonTitle}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              Reason of Our Success
            </motion.h2>
            <div className={styles.reasonGrid}>
              {[
                { 
                  icon: <LuTarget size={45} />, 
                  title: 'Strategic Digital Marketing', 
                  desc: 'We implement data-driven strategies tailored to your business needs. Our expertise in SEO, PPC and social media marketing ensures increased visibility, engagement, and conversions.' 
                },
                { 
                  icon: <LuEye size={45} />, 
                  title: 'Innovative & Creative Approach', 
                  desc: 'Creativity is at the core of our digital solutions. We craft compelling content, eye-catching designs, and result-oriented campaigns to keep your brand ahead of the competition.' 
                },
                { 
                  icon: <LuGem size={45} />, 
                  title: 'Client-Centric Solutions', 
                  desc: 'Your success is our priority. We offer personalized marketing solutions that align with your business goals, ensuring maximum ROI and sustainable growth.' 
                }
              ].map((item, idx) => (
                <motion.div 
                  key={idx}
                  className={styles.reasonCard}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.2 }}
                >
                   <div className={styles.reasonIcon}>{item.icon}</div>
                   <h4>{item.title}</h4>
                   <p>{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Result Driven & Teamwork */}
        <section className={styles.story} style={{ padding: '2rem 1.5rem 6rem' }}>
          <div className={styles.storyContent} style={{ opacity: 1 }}>
            <div className={styles.storyText}>
              <h2 style={{ color: 'var(--primary-blue)', marginBottom: '0.5rem', fontSize: '2.5rem' }}>Result Driven</h2>
              <h4 style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '1.5rem', marginBottom: '1.5rem' }}>Digital Marketing Services</h4>
              <p>What would equally excite you is our strategically planned, well designed, wide range of services which are aimed at giving you the broadest possible visibility. Digital Marketing has become an integral part of most of the companies' business promotion plans. At VM Softsys, we ensure that we make your investment and faith count, by promoting your business/services, across every social media platform. This is not just promotion. We will do what it needs to convert prospects into confirmed business opportunities for you.</p>
              
              <h2 style={{ color: 'var(--primary-blue)', marginTop: '3rem', marginBottom: '1.5rem', fontSize: '2.5rem' }}>Teamwork Drives our Plethora of Services</h2>
              <p>Subject Matter experts and down to earth but a fiercely determined leadership team drive our plethora of services which include SEO, SEM, SMM, SMO, Web Design and Development, Online Profile building for doctors and professionals, ORM and high profile, plagiarism free content development covering a wide range of subjects. Our strength lies in realizing the true potential of your business and works towards getting the best ROI for your investment and thereby, propelling your business to the next level.</p>
            </div>
            <div className={styles.storyImage}>
               <Image 
                src={assetUrl("/assets/result-drive.png")} 
                alt="Result Driven" 
                width={600} 
                height={500} 
                className={styles.mainImg}
                style={{ border: 'none', boxShadow: 'none' }}
               />
            </div>
          </div>
        </section>

        {/* CEO Section */}
        <section className={styles.story} style={{ marginTop: '4rem', padding: '2rem 1.5rem', background: '#f9fbfd' }}>
          <div 
            className={styles.storyContent}
            style={{ 
              maxWidth: '1200px', 
              margin: '0 auto', 
              gap: '2rem', 
              borderTop: '5px solid #f6a74b', 
              paddingTop: '2rem', 
              alignItems: 'center',
              opacity: 1
            }}
          >
             <div className={styles.storyImage}>
                <Image 
                 src={assetUrl("/assets/siddu-metri.png")} 
                 alt="Siddu Metri" 
                 width={500} 
                 height={600} 
                 className={styles.ceoImg}
                />
             </div>
            <div className={styles.storyText}>
              <h2 style={{ color: 'var(--primary-blue)', fontSize: '2.4rem', marginBottom: '1.5rem', textTransform: 'uppercase' }}>CEO - SIDDU METRI</h2>
              <div style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: '1.8' }}>
                <p style={{ marginBottom: '1.5rem' }}>
                  The dynamic CEO of VM Softsys, Mr. Siddu Metri had humble beginnings in Managuli, Vijayapura studying in
                  the govt school and Swami Vivekananda Rural School (Ramakrishna Ashram) till the 10th standard.
                  Coming from a Kannada medium back- ground didn't faze Mr Metri as he finished his Pre-University in
                  Karnataka Science College, Dharwad and then completed Bachelors of Engineering in Jnana Vikas
                  Institute of Technology, Bidadi with flying colors.
                </p>
                <p>
                  With his gogetting nature and the perfectionist he is, he has achieved everything till date with sheer
                  determination and hard work. His educational background and initial experience of working in digital
                  marketing experience has helped him channel VM Softsys in the right direction.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className={styles.team}>
          <div className={styles.sectionHeader}>
             <span className={styles.tag}>Power House of Creative Minds</span>
             <h2 className={styles.sectionTitle}>Meet the Experts</h2>
          </div>
          <div className={styles.memberSectionWrapper}>
            {loading ? (
              <div key="skeletons" className={styles.expertGrid}>
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={`skeleton-${i}`} className={styles.expertCard} style={{ opacity: 0.6, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: '#e2e8f0', marginBottom: '1.5rem', animation: 'pulse 2s infinite' }}></div>
                    <div style={{ width: '70%', height: '20px', background: '#e2e8f0', borderRadius: '4px', marginBottom: '1rem' }}></div>
                    <div style={{ width: '50%', height: '15px', background: '#e2e8f0', borderRadius: '4px' }}></div>
                  </div>
                ))}
              </div>
            ) : experts.length > 0 ? (
              <div key="member-static" className={styles.expertGrid}>
                {experts.map((m, i) => (
                  <div 
                    key={m.id || i} 
                    className={styles.expertCard}
                    style={{ 
                      opacity: 1, 
                      visibility: 'visible',
                      transform: 'none'
                    }}
                  >
                    <div className={styles.expertImg}>
                      {m.image ? (
                        <Image 
                          src={assetUrl(m.image)} 
                          alt={m.name || 'Team member'} 
                          fill 
                          sizes="180px"
                          style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                          className="object-cover"
                        />
                      ) : (
                        m.name?.charAt(0) || '?'
                      )}
                    </div>
                    <h3>{m.name}</h3>
                    <span className={styles.expertRole}>{m.role}</span>
                    <p>{m.bio}</p>
                    {m.expertise && m.expertise.length > 0 && (
                      <div className={styles.expertiseList} style={{marginTop: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center'}}>
                        {m.expertise.map((exp: string, idx: number) => (
                          <span key={idx} style={{fontSize: '0.75rem', padding: '0.25rem 0.75rem', background: 'rgba(27, 117, 186, 0.1)', borderRadius: '20px', fontWeight: 700}}>
                            {exp}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ gridColumn: '1 / -1', textAlign: 'center', width: '100%', padding: '4rem 1rem' }}>
                No team members found.
              </p>
            )}
          </div>
        </section>

        {/* Career Section Preview */}
        <section className={styles.careerPreview}>
          <div className={styles.careerContent} style={{ opacity: 1 }}>
            <div className={styles.careerText}>
              <span className={styles.tag}>Work With Us</span>
              <h2>Join Our Creative Team</h2>
              <p>We are always looking for passionate individuals who want to make a difference in the digital world. At VM Softsys, you'll work on exciting projects and grow with the best in the industry.</p>
              <div className={styles.careerStats}>
                <div className={styles.cStat}>
                  <LuCircleCheck size={20} />
                  <span>Flexible Work Environment</span>
                </div>
                <div className={styles.cStat}>
                  <LuCircleCheck size={20} />
                  <span>Growth Opportunities</span>
                </div>
                <div className={styles.cStat}>
                  <LuCircleCheck size={20} />
                  <span>Innovation First</span>
                </div>
              </div>
              <Link href="/careers" className="btn-brand" prefetch={false}>
                View Openings
                <LuArrowRight size={20} />
              </Link>
            </div>
            <div className={styles.careerImage}>
              <Image 
                src={assetUrl("/assets/join-us.avif")} 
                alt="Join Our Team" 
                width={550} 
                height={400} 
                className={styles.mainImg}
              />
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className={styles.finalCta}>
          <motion.div 
            className={styles.ctaCard}
            initial={{ opacity: 0.1, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2>Ready to Grow Your Digital Presence?</h2>
            <p>
              Join hands with Bangalore's leading digital agency. Let's transform your vision into reality.
            </p>
            <Link href="/contact" className="btn-brand btn-large" prefetch={false}>
              Contact Us Now
              <LuArrowRight size={24} />
            </Link>
          </motion.div>
        </section>
      </div>
    </>
  );
}

