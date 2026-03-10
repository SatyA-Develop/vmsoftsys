'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

export default function NavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // When pathname or searchParams change, it means navigation happened or is happening.
    // In a static export, this is immediate, but we can fake a brief transition for UX
    // or let it show if there's any delay.
    
    // Start loader
    setLoading(true);

    // End loader after a small delay to ensure rendering is done
    const timer = setTimeout(() => {
      setLoading(false);
    }, 400); // 400ms is a good "premium" feel transition

    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, var(--primary-blue), #60a5fa)',
            zIndex: 10000,
            boxShadow: '0 0 10px rgba(31, 136, 201, 0.5)',
            pointerEvents: 'none'
          }}
        >
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            style={{
              height: '100%',
              backgroundColor: 'white',
              opacity: 0.3
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
