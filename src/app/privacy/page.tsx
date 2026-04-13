import SEO from '@/components/SEO';
import styles from './page.module.css';

export default function PrivacyPage() {
  return (
    <>
      <SEO title="Privacy Policy - VM SoftSys" />
      <div className={styles.container}>
        <div className={styles.content}>
          <h1>Privacy Policy</h1>
          <p className={styles.lastUpdate}>Last Updated: February 13, 2026</p>
          
          <section className={styles.section}>
            <h2>1. Introduction</h2>
            <p>Welcome to VM Softsys. We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you how we look after your personal data when you visit our website.</p>
          </section>

          <section className={styles.section}>
            <h2>2. Data We Collect</h2>
            <p>We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:</p>
            <ul>
              <li>Identity Data includes first name, last name, username or similar identifier.</li>
              <li>Contact Data includes email address and telephone numbers.</li>
              <li>Technical Data includes internet protocol (IP) address, your login data, browser type and version.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2>3. How We Use Your Data</h2>
            <p>We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:</p>
            <ul>
              <li>Where we need to perform the contract we are about to enter into or have entered into with you.</li>
              <li>Where it is necessary for our legitimate interests.</li>
              <li>Where we need to comply with a legal obligation.</li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
