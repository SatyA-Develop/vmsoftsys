import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WelcomePopup from "@/components/WelcomePopup";
import AnniversaryPopup from "@/components/layout/AnniversaryPopup";
import LiveChat from "@/components/LiveChat";
import { ToastProvider } from "@/components/ui/Toast";
import { Suspense } from "react";
import Script from "next/script";
import NavigationLoader from "@/components/NavigationLoader";
import { assetUrl } from "@/lib/paths";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { UserProvider } from "@/context/UserContext";
import { LanguageProvider } from "@/context/LanguageContext";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VM SoftSys - Digital Solutions & Marketing",
  description: "Premium web development, mobile apps, and digital marketing services. Transform your business with cutting-edge technology.",
  keywords: "web development, mobile apps, digital marketing, SEO, software solutions",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href={assetUrl("/favicon.png")} type="image/png" />
        <link rel="apple-touch-icon" href={assetUrl("/favicon.png")} />
        <meta name="theme-color" content="#1478B4" />
        
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-1PW2HFWWZJ"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-1PW2HFWWZJ');
          `}
        </Script>
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <ToastProvider>
          <UserProvider>
            <LanguageProvider>
              <Suspense fallback={null}>
                <NavigationLoader />
              </Suspense>
              {/* Force word break fix globally via script injection for absolute coverage */}
              <script
                dangerouslySetInnerHTML={{
                  __html: `
                    (function() {
                      // 1. Force global word-break and hyphen rules
                      const style = document.createElement('style');
                      style.innerHTML = 'p, h1, h2, h3, h4, h5, h6, span, a, li, blockquote, td, th { word-break: normal !important; word-wrap: break-word !important; overflow-wrap: break-word !important; -webkit-hyphens: none !important; hyphens: none !important; }';
                      document.head.appendChild(style);

                      // 2. Recursive function to replace &nbsp; characters (U+00A0) in text nodes with regular spaces
                      const fixNBSPNodes = (node) => {
                        const nbsp = String.fromCharCode(160);
                        if (node.nodeType === 3) { // Text node
                           let val = node.nodeValue;
                           if (val.indexOf(nbsp) !== -1) val = val.split(nbsp).join(" ");
                           if (val.indexOf("&nbsp;") !== -1) val = val.split("&nbsp;").join(" ");
                           node.nodeValue = val;
                        } else if (node.nodeType === 1 && node.nodeName !== "SCRIPT" && node.nodeName !== "STYLE") {
                           for (let i = 0; i < node.childNodes.length; i++) {
                             fixNBSPNodes(node.childNodes[i]);
                           }
                        }
                      };

                      // Run once on load
                      if (document.body) fixNBSPNodes(document.body);
                      
                      // Also catch future dynamic content (swipers, etc)
                      const observer = new MutationObserver((mutations) => {
                        mutations.forEach((mutation) => {
                          mutation.addedNodes.forEach((node) => fixNBSPNodes(node));
                        });
                      });
                      observer.observe(document.documentElement, { childList: true, subtree: true });
                    })();
                  `,
                }}
              />
              <Navbar />
              <main style={{ paddingTop: 'var(--nav-height)' }}>
                {children}
              </main>
              <Footer />
              <WelcomePopup />
              <AnniversaryPopup />
              <LiveChat />
              <ConfirmDialog />
            </LanguageProvider>
          </UserProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
