'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { assetUrl } from '@/lib/paths';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'react-icons/fi';
import { getServices } from '@/lib/wordpress';
import { services as hardcodedServices } from '@/data/services';
import { decodeHTML } from '@/lib/dom-utils';
import { useUser } from '@/context/UserContext';
import { useLanguage } from '@/context/LanguageContext';
import styles from './Navbar.module.css';

// Decode HTML entities like &amp; -> &, &#039; -> ', etc.
// Shared decodeHTML utility used


const DynamicIcon = ({ name, size = 20 }: { name: string, size?: number }) => {
  // Map Lucide icon names to Fi equivalents if they differ, or just prepend 'Fi'
  const iconKey = `Fi${name}`;
  const IconComponent = (Icons as any)[iconKey];
  if (!IconComponent) return <Icons.FiBriefcase size={size} />; 
  return <IconComponent size={size} />;
};

const defaultMegaMenuItems = {
  services: [
    {
      category: 'Solutions',
      icon: <Icons.FiCode size={20} />,
      items: [
        { name: 'Web Development', href: '/services' },
        { name: 'Digital Marketing', href: '/services' },
        { name: 'Cloud Solutions', href: '/services' },
      ],
    },
  ],
  clients: [
    {
      category: 'Our Portfolio',
      icon: <Icons.FiUsers size={20} />,
      items: [
        { name: 'Our Clients', href: '/clients' },
        { name: 'Social Media PDF', href: '/clients/social-media' },
        { name: 'SEO Case Studies PDF', href: '/clients/seo' },
      ],
    },
  ],
};

const navLinks = [
  { name: 'Home', translationKey: 'nav.home', href: '/' },
  { name: 'About Us', translationKey: 'nav.about', href: '/about' },
  { name: 'Services', translationKey: 'nav.services', href: '/services', hasMegaMenu: true },
  { name: 'Projects', translationKey: 'nav.projects', href: '/projects' },
  { name: 'Our Clients', translationKey: 'nav.clients', href: '/clients', hasDropdown: true },
  { name: 'Blog', translationKey: 'nav.blog', href: '/blog' },
  { name: 'Contact', translationKey: 'nav.contact', href: '/contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState<string | null>(null);
  const [showServicesMobile, setShowServicesMobile] = useState(false);
  const [showClientsMobile, setShowClientsMobile] = useState(false);
  const [dynamicServicesData, setDynamicServicesData] = useState<any[]>([]);
  const { user, logout: logoutUser } = useUser();
  const { t } = useLanguage();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const closeTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const fetchNavbarServices = async () => {
      try {
        const data = await getServices();
        if (Array.isArray(data) && data.length > 0) {
          const formatted = data.map((s: any) => ({
            title: decodeHTML(s.title.rendered),
            link: `/services/${s.slug}`,
            slug: s.slug
          }));
          setDynamicServicesData(formatted);
        }
      } catch (error) {
        console.error('Navbar services fetch failed:', error);
      }
    };
    fetchNavbarServices();
  }, [pathname]); // Refresh on navigation to keep it live

  const servicesList = dynamicServicesData.length > 0 ? dynamicServicesData : hardcodedServices;

  // Categorization logic
  const devKeywords = ['web', 'design', 'ui/ux', 'development', 'software', 'app', 'mobile'];
  const marketingKeywords = ['marketing', 'seo', 'ppc', 'content', 'social', 'advertising', 'branding'];
  const growthKeywords = ['optimization', 'link', 'rate', 'conversion', 'analytics', 'strategy'];

  const categorizedIds = new Set();
  
  const devServices = servicesList.filter(s => {
    const t = s.title.toLowerCase();
    const match = devKeywords.some(k => t.includes(k));
    if (match) categorizedIds.add(s.slug);
    return match;
  });

  const marketingServices = servicesList.filter(s => {
    const t = s.title.toLowerCase();
    const match = marketingKeywords.some(k => t.includes(k)) && !categorizedIds.has(s.slug);
    if (match) categorizedIds.add(s.slug);
    return match;
  });

  const growthServices = servicesList.filter(s => {
    const t = s.title.toLowerCase();
    const match = growthKeywords.some(k => t.includes(k)) && !categorizedIds.has(s.slug);
    if (match) categorizedIds.add(s.slug);
    return match;
  });

  const otherServices = servicesList.filter(s => !categorizedIds.has(s.slug));

  // Group services for mega menu
  const megaMenuData = [
    {
      category: 'Development & Design',
      icon: <DynamicIcon name="Code" />,
      items: devServices.map((s: any) => ({ name: s.title, href: s.link || `/services/${s.slug}` }))
    },
    {
      category: 'Marketing & Strategy',
      icon: <DynamicIcon name="TrendingUp" />,
      items: marketingServices.map((s: any) => ({ name: s.title, href: s.link || `/services/${s.slug}` }))
    },
    {
      category: 'Optimization & Growth',
      icon: <DynamicIcon name="Search" />,
      items: growthServices.map((s: any) => ({ name: s.title, href: s.link || `/services/${s.slug}` }))
    },
    {
      category: 'Our Solutions',
      icon: <DynamicIcon name="Grid" />,
      items: otherServices.map((s: any) => ({ name: s.title, href: s.link || `/services/${s.slug}` }))
    }
  ].filter(cat => cat.items.length > 0);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  const confirmLogout = () => {
    logoutUser();
    setShowLogoutConfirm(false);
    router.push('/');
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };


  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>
      <div className={styles.navContainer}>
        {/* Logo */}
        <Link href="/" className={styles.logo} prefetch={false}>
          <Image 
            src={assetUrl("/images/VMS_logo.png")} 
            alt="VM SoftSys Logo" 
            width={280} 
            height={75}
            priority
            className={styles.logoImage}
          />
        </Link>

        {/* Desktop Menu */}
        <div className={styles.desktopMenu}>
          {navLinks.map((link) => (
              <div 
                key={link.name} 
                className={styles.navItemWrapper}
                onMouseEnter={() => {
                  if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
                  if (link.hasMegaMenu || link.hasDropdown) setActiveMegaMenu(link.name);
                }}
                onMouseLeave={() => {
                  if (link.hasMegaMenu || link.hasDropdown) {
                    closeTimeoutRef.current = setTimeout(() => {
                      setActiveMegaMenu(null);
                    }, 300);
                  }
                }}
              >
                <Link
                  href={link.href}
                  prefetch={false}
                  className={`${styles.navLink} ${
                    (link.href === '/' ? pathname === '/' : pathname === link.href || pathname?.startsWith(`${link.href}/`)) 
                    ? styles.active : ''
                  }`}
                >
                  {t((link as any).translationKey || link.name)}
                  {(link.hasMegaMenu || link.hasDropdown) && <Icons.FiChevronDown size={16} className={styles.chevron} />}
                </Link>
                
                {/* Mega Menu */}
                <AnimatePresence>
                  {link.hasMegaMenu && activeMegaMenu === link.name && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, x: '-50%' }}
                      animate={{ opacity: 1, y: 0, x: '-50%' }}
                      exit={{ opacity: 0, y: 10, x: '-50%' }}
                      transition={{ duration: 0.2 }}
                      className={styles.megaMenu}
                    >
                      <div className={styles.megaMenuContent}>
                        {(link.name === 'Services' ? megaMenuData : defaultMegaMenuItems.clients).map((category) => (
                          <div key={category.category} className={styles.megaMenuCategory}>
                            <Link href="/services" className={styles.categoryHeader} prefetch={false}>
                              {category.icon}
                              <h3>{category.category}</h3>
                            </Link>
                            <ul className={styles.categoryItems}>
                              {category.items.map((item) => (
                                <li key={item.name}>
                                  <Link href={item.href} className={styles.megaMenuItem} prefetch={false}>
                                    {item.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <div className={styles.megaMenuFooter}>
                        <p>Need custom solutions? <Link href="/contact" className={styles.ctaLink} prefetch={false}>Contact us →</Link></p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Simple Dropdown */}
                <AnimatePresence>
                  {link.hasDropdown && activeMegaMenu === link.name && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.2 }}
                      className={styles.dropdown}
                    >
                      <ul className={styles.dropdownItems}>
                        {defaultMegaMenuItems.clients[0].items.map((item) => (
                          <li key={item.name}>
                            <Link href={item.href} className={styles.dropdownItem} prefetch={false}>
                              {item.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
          ))}
        </div>

        {/* Actions */}
        <div className={styles.actions}>


          {/* Login/Portal Button */}
          {/* {user ? (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <Link 
                href="/dashboard" 
                className={styles.loginBtn}
                prefetch={false}
              >
                <Icons.FiUser size={18} />
                <span>{t('nav.dashboard')}</span>
              </Link>
              <button onClick={handleLogout} className={styles.logoutBtn} aria-label="Logout">
                <Icons.FiLogOut size={18} />
              </button>
            </div>
          ) : (
            <Link href="/login" className={styles.loginBtn} prefetch={false}>
              <Icons.FiUser size={18} />
              <span>{t('nav.portal')}</span>
            </Link>
          )} */}

          {/* Mobile Toggle */}
          <button className={styles.mobileToggle} onClick={() => setIsOpen(!isOpen)} style={{ zIndex: 1001 }}>
            {isOpen ? <Icons.FiX size={24} /> : <Icons.FiMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              className={styles.mobileOverlay}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={styles.mobileMenu}
            >
              <div className={styles.mobileMenuHeader}>
                <button className={styles.closeMenuBtn} onClick={() => setIsOpen(false)}>
                  <Icons.FiX size={28} />
                </button>
              </div>

              <div className={styles.mobileMenuContent}>
                {navLinks.map((link) => (
                  <div key={link.name} className={styles.mobileNavItem}>
                    <div className={styles.mobileLinkRow}>
                      <Link
                        href={link.href}
                        prefetch={false}
                        className={`${styles.mobileNavLink} ${
                          (link.href === '/' ? pathname === '/' : pathname === link.href || pathname?.startsWith(`${link.href}/`)) 
                          ? styles.active : ''
                        }`}
                        onClick={() => setIsOpen(false)}
                      >
                        {t((link as any).translationKey || link.name)}
                      </Link>
                      {(link.hasMegaMenu || link.hasDropdown) && (
                        <button 
                          className={styles.mobileChevron}
                          onClick={() => {
                            if (link.name === 'Services') setShowServicesMobile(!showServicesMobile);
                            if (link.name === 'Our Clients') setShowClientsMobile(!showClientsMobile);
                          }}
                        >
                          <Icons.FiChevronDown 
                            size={20} 
                            style={{ 
                              transform: (link.name === 'Services' ? showServicesMobile : showClientsMobile) ? 'rotate(180deg)' : 'rotate(0)',
                              transition: 'transform 0.3s'
                            }} 
                          />
                        </button>
                      )}
                    </div>
                    
                    {(link.hasMegaMenu || link.hasDropdown) && (
                      <AnimatePresence>
                        {((link.name === 'Services' && showServicesMobile) || (link.name === 'Our Clients' && showClientsMobile)) && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className={styles.mobileSubMenu}
                          >
                            {link.hasMegaMenu ? (
                              (link.name === 'Services' ? megaMenuData : defaultMegaMenuItems.clients).map((cat) => (
                                <div key={cat.category} className={styles.mobileSubCat}>
                                  <div className={styles.mobileSubCatHeader}>
                                    {cat.icon}
                                    <span>{cat.category}</span>
                                  </div>
                                  <div className={styles.mobileSubItems}>
                                    {cat.items.map((item) => (
                                      <Link 
                                        key={item.name} 
                                        href={item.href}
                                        prefetch={false}
                                        onClick={() => setIsOpen(false)}
                                      >
                                        {item.name}
                                      </Link>
                                    ))}
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className={styles.mobileSubItems} style={{ paddingLeft: '1rem' }}>
                                {defaultMegaMenuItems.clients[0].items.map((item) => (
                                  <Link 
                                    key={item.name} 
                                    href={item.href}
                                    prefetch={false}
                                    onClick={() => setIsOpen(false)}
                                  >
                                    {item.name}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    )}
                  </div>
                ))}
              </div>
              
              {/* <div className={styles.mobileFooter}>
                {user ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
                    <Link 
                      href="/dashboard" 
                      className={styles.mobileLoginBtn} 
                      onClick={() => setIsOpen(false)}
                    >
                      <Icons.FiUser size={18} />
                      <span>{t('nav.dashboard')}</span>
                    </Link>
                    <button 
                      className={styles.mobileLogoutBtn} 
                      onClick={handleLogout}
                    >
                      <Icons.FiLogOut size={18} />
                      <span>{t('nav.logout')}</span>
                    </button>
                  </div>
                ) : (
                  <Link href="/login" className={styles.mobileLoginBtn} onClick={() => setIsOpen(false)} prefetch={false}>
                    <Icons.FiUser size={18} />
                    <span>{t('nav.portal')}</span>
                  </Link>
                )}
              </div> */}
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {/* Logout Confirmation Popup */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <div className={styles.modalWrapper}>
            <motion.div 
              className={styles.modalOverlay}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={cancelLogout}
            />
            <motion.div 
              className={styles.logoutPopup}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              <div className={styles.popupIcon}>
                <Icons.FiLogOut size={32} />
              </div>
              <h3>{t('nav.logout_confirm.title')}</h3>
              <p>{t('nav.logout_confirm.message')}</p>
              <div className={styles.popupActions}>
                <button onClick={cancelLogout} className={styles.cancelBtn}>
                  {t('nav.logout_confirm.cancel')}
                </button>
                <button onClick={confirmLogout} className={styles.confirmBtn}>
                  {t('nav.logout_confirm.confirm')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </nav>
  );
}
