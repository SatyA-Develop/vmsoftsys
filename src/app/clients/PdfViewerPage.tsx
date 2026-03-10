'use client';

import React from 'react';
import Link from 'next/link';
import { LuArrowLeft, LuDownload, LuExternalLink } from 'react-icons/lu';
import SEO from '@/components/SEO';
import { assetUrl } from '@/lib/paths';
import styles from './pdf.module.css';

interface PdfViewerPageProps {
  title: string;
  pdfUrl: string;
  description: string;
}

export default function PdfViewerPage({ title, pdfUrl, description }: PdfViewerPageProps) {
  return (
    <>
      <SEO title={`${title} - VM SoftSys`} description={description} />
      
      <div className={styles.container}>
        <div className={styles.header}>
          <Link href="/clients" className={styles.backLink}>
            <LuArrowLeft size={20} />
            Back to Clients
          </Link>
          <div className={styles.actions}>
            <a href={assetUrl(pdfUrl)} download className="btn-brand">
              <LuDownload size={18} />
              Download PDF
            </a>
          </div>
        </div>

        <div className={styles.viewerWrapper}>
          <iframe 
            src={`${assetUrl(pdfUrl)}#toolbar=0`} 
            className={styles.iframe}
            title={title}
          />
        </div>
      </div>
    </>
  );
}
