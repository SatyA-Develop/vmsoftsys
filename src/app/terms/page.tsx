import SEO from '@/components/SEO';
import styles from '../privacy/page.module.css';

export default function TermsPage() {
  return (
    <>
      <SEO title="Terms of Service - VM SoftSys" />
      <div className={styles.container}>
        <div className={styles.content}>
          <h1>Terms of Service</h1>
          <p className={styles.lastUpdate}>Last Updated: February 13, 2026</p>
          
          <section className={styles.section}>
            <h2>1. Agreement to Terms</h2>
            <p>By accessing or using our services, you agree to be bound by these Terms of Service. If you do not agree to all of these terms, do not use our services.</p>
          </section>

          <section className={styles.section}>
            <h2>2. Services</h2>
            <p>VM SoftSys provides software development, digital marketing, and consulting services. We reserve the right to modify or discontinue any service at any time without notice.</p>
          </section>

          <section className={styles.section}>
            <h2>3. Intellectual Property</h2>
            <p>All content, features, and functionality on this website are the exclusive property of VM SoftSys and are protected by international copyright, trademark, and other intellectual property laws.</p>
          </section>
        </div>
      </div>
    </>
  );
}
