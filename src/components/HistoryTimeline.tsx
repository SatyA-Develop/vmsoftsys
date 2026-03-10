"use client";

import { motion } from 'framer-motion';
import { LuRocket, LuGlobe, LuLightbulb, LuCircleCheck, LuTrophy, LuSparkles } from 'react-icons/lu';
import styles from '../app/page.module.css';

interface HistoryItem {
  year: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
}

const historyData: HistoryItem[] = [
  { year: '2015', title: 'The Foundation', desc: 'Founded in Bangalore with a mission to deliver tech excellence and digital transformation.', icon: <LuRocket size={24} /> },
  { year: '2017', title: 'Global Expansion', desc: 'Secured first major international contracts, expanding our offshore capabilities globally.', icon: <LuGlobe size={24} /> },
  { year: '2019', title: 'Innovation Hub', desc: 'Launched our dedicated R&D lab for Cloud Computing and AI-driven solutions.', icon: <LuLightbulb size={24} /> },
  { year: '2021', title: '300+ Milestones', desc: 'Successfully delivered over 300 projects across 12 countries with 98% client satisfaction.', icon: <LuCircleCheck size={24} /> },
  { year: '2023', title: 'Industry Leader', desc: 'Awarded "Digital Transformation Partner of the Year" at the Tech Excellence Awards.', icon: <LuTrophy size={24} /> },
  { year: '2025', title: 'Future Vision', desc: 'Moving towards Sustainable Tech and expanding our presence into the European market.', icon: <LuSparkles size={24} /> },
];

export default function HistoryTimeline() {
  return (
    <div className={styles.timeline}>
      {historyData.map((item, index) => (
        <motion.div 
          key={index} 
          className={styles.timelineItem}
          initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: index * 0.1 }}
        >
          <div className={styles.yearCard}>
            <div className={styles.yearIcon}>{item.icon}</div>
            <span className={styles.yearText}>{item.year}</span>
          </div>
          <div className={styles.timelinePoint}></div>
          <div className={styles.descCard}>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
