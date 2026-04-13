import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiMail, FiPhone, FiMapPin, FiFacebook, FiInstagram, FiLinkedin } from 'react-icons/fi';
import { assetUrl } from '@/lib/paths';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Link href="/" className={styles.logoLink} prefetch={false}>
              <Image
                src={assetUrl("/images/VMS_logo.png")}
                alt="VM Softsys Logo"
                width={180}
                height={50}
                className={styles.logoImage}
                priority
              />
            </Link>
            <p className={styles.description}>
              Innovative software solutions and digital marketing services to help your business grow in the digital era.
            </p>
            <div className={styles.socials}>
              <a href="https://www.facebook.com/vmsoftsys" target="_blank" rel="noopener noreferrer" className={styles.socialLink}><FiFacebook size={20} /></a>
              <a href="https://www.instagram.com/vmsoftsys/profilecard/?igsh=Z2tqNjllZWFoY3p4" target="_blank" rel="noopener noreferrer" className={styles.socialLink}><FiInstagram size={20} /></a>
              <a href="https://www.linkedin.com/company/vm-softsys/" target="_blank" rel="noopener noreferrer" className={styles.socialLink}><FiLinkedin size={20} /></a>
            </div>
          </div>

          <div>
            <h4 className={styles.title}>Quick Links</h4>
            <ul className={styles.list}>
              <li><Link href="/about" prefetch={false}>About Us</Link></li>
              <li><Link href="/services" prefetch={false}>Services</Link></li>
              <li><Link href="/projects" prefetch={false}>Our Projects</Link></li>
              <li><Link href="/blog" prefetch={false}>Blog</Link></li>
              <li><Link href="/careers" prefetch={false}>Careers</Link></li>
              <li><Link href="/contact" prefetch={false}>Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className={styles.title}>Services</h4>
            <ul className={styles.list}>
              <li><Link href="/services/website-design-development-bangalore" prefetch={false}>Web Development</Link></li>
              <li><Link href="/services/ui-ux-design-services-bangalore" prefetch={false}>UI/UX Design</Link></li>
              <li><Link href="/services/digital-marketing-agency-bangalore" prefetch={false}>Digital Marketing</Link></li>
              <li><Link href="/services/seo-agency-in-bangalore" prefetch={false}>SEO Services</Link></li>
            </ul>
          </div>

          <div>
            <h4 className={styles.title}>Contact Us</h4>
            <ul className={styles.list}>
              <li className={styles.contactItem}>
                <FiMapPin size={18} className={styles.icon} />
                <a href="https://maps.google.com/?q=75+Sirimudi+Complex+Basaveshwar+Nagar+Bengaluru" target="_blank" rel="noopener noreferrer">
                  #75, Sirimudi Complex, Basaveshwar Nagar, Bengaluru
                </a>
              </li>
              <li className={styles.contactItem}>
                <FiPhone size={18} className={styles.icon} />
                <a href="tel:+919019543005">+91 90195 43005</a>
              </li>
              <li className={styles.contactItem}>
                <FiMail size={18} className={styles.icon} />
                <a href="mailto:contact@vmsoftsys.com">contact@vmsoftsys.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>© {new Date().getFullYear()} VM Softsys. All Rights Reserved.</p>
          <div className={styles.legal}>
            <Link href="/privacy" prefetch={false}>Privacy Policy</Link>
            <Link href="/terms" prefetch={false}>Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
