import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WelcomePopup from "@/components/WelcomePopup";
import LiveChat from "@/components/LiveChat";
import { ToastProvider } from "@/components/ui/Toast";
import { Suspense } from "react";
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
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <ToastProvider>
          <UserProvider>
            <LanguageProvider>
              <Suspense fallback={null}>
                <NavigationLoader />
              </Suspense>
              <Navbar />
              <main style={{ paddingTop: 'var(--nav-height)' }}>
                {children}
              </main>
              <Footer />
              <WelcomePopup />
              <LiveChat />
              <ConfirmDialog />
            </LanguageProvider>
          </UserProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
