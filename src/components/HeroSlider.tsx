"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation, EffectFade } from "swiper/modules";
import { motion, AnimatePresence } from "framer-motion";
import { basePath, assetUrl } from "@/lib/paths";
import styles from "./HeroSlider.module.css";

// Import Swiper styles
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/effect-fade";

import arrowLeftSrc from "@/../public/images/arrows/arrow-left.svg";
import arrowRightSrc from "@/../public/images/arrows/arrow-right.svg";

const slides = [
  {
    id: 1,
    image: '/images/home-assets/welcome-about-1.webp',
    title: 'Your Trusted',
    highlight: 'VM Softsys Agency',
    subtitle: 'Our Digital Agency With Excellence Services',
    cta: 'Know More',
    ctaLink: '/services/digital-marketing',
    secondaryCta: 'About Us',
    secondaryLink: '/about',
    bgGradient: 'linear-gradient(135deg, #e2f0fb 0%, #f6f9fc 100%)'
  },
  {
    id: 2,
    image: '/images/home-assets/home-seo-banner-2.webp',
    title: 'SEO that works for',
    highlight: 'your Brand',
    subtitle: 'Boost Rankings. Drive Traffic. Maximize Growth \nLet\'s help you be at the top of SEO.',
    cta: 'Know More',
    ctaLink: '/services/seo',
    secondaryCta: 'About Us',
    secondaryLink: '/about',
    bgGradient: 'linear-gradient(135deg, #eef2f3 0%, #8e9eab 100%)'
  },
  {
    id: 3,
    image: '/images/home-assets/home-websites-banner-3.webp',
    title: 'Innovative Websites To',
    highlight: 'Suit Your Brand',
    subtitle: 'User Friendly. Responsive. Accurate \nWe build Your Digital Presence!!',
    cta: 'Know More',
    ctaLink: '/services/web-development',
    secondaryCta: 'About Us',
    secondaryLink: '/about',
    bgGradient: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)'
  },
  {
    id: 4,
    image: '/images/home-assets/home-smm-banner-4.webp',
    title: 'Smart Strategies for Your',
    highlight: 'Social Media Management',
    subtitle: 'Content That Speaks, Engages & Converts \nLet’s Make Social Media Work for You!',
    cta: 'Know More',
    ctaLink: '/services/social-media',
    secondaryCta: 'About Us',
    secondaryLink: '/about',
    bgGradient: 'linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)'
  },
  {
    id: 5,
    image: '/images/home-assets/home-design-banner-5.webp',
    title: 'Designs',
    highlight: 'That Inspire',
    subtitle: 'Creativity That Speaks \nBringing Your Ideas to Life with Our Stunning Designs',
    cta: 'Know More',
    ctaLink: '/services/ui-ux',
    secondaryCta: 'About Us',
    secondaryLink: '/about',
    bgGradient: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
  }
];

export default function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className={styles.sliderContainer}>
      <Swiper
        modules={[Autoplay, Pagination, Navigation, EffectFade]}
        effect="fade"
        speed={1000}
        autoHeight={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        pagination={{
          clickable: true,
          renderBullet: function (index, className) {
            return (
              '<span class="' +
              className +
              ' swiper-pagination-bullet-custom"></span>'
            );
          },
        }}
        navigation={{
          nextEl: ".swiper-button-next-custom",
          prevEl: ".swiper-button-prev-custom",
        }}
        loop={true}
        className="h-full w-full"
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={slide.id} className={styles.slide} style={{ background: slide.bgGradient }}>
            {/* Content & Image Wrapper */}
            <div className={styles.contentWrapper}>
              <div className={styles.contentContainer}>
                <div className={styles.textContent}>
                  <h1 className={styles.title}>
                    {slide.title} <br />
                    <span className={styles.highlight}>
                      {slide.highlight}
                    </span>
                  </h1>

                  <p className={styles.subtitle}>
                    {slide.subtitle}
                  </p>

                  <div className={styles.ctaGroup}>
                    <Link
                      href={slide.ctaLink}
                      className={styles.primaryBtn}
                    >
                      {slide.cta}
                      <LuArrowRight size={20} />
                    </Link>

                    <Link
                      href={slide.secondaryLink}
                      className={styles.secondaryBtn}
                    >
                      {slide.secondaryCta}
                    </Link>
                  </div>
                </div>
              </div>

              {/* Image to the right */}
              <div className={styles.imageRequest}>
                <Image
                  src={assetUrl(slide.image)}
                  alt={slide.title}
                  width={600}
                  height={500}
                  priority={index === 0}
                  className={styles.sliderImage}
                  style={{ objectFit: "contain", maxWidth: "100%", height: "auto" }}
                />
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Manual Navigation Buttons with Commented Out SVG */}
      <div className="swiper-button-prev swiper-button-prev-custom">
        {/* <svg class="swiper-navigation-icon" width="11" height="20" viewBox="0 0 11 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0.38296 20.0762C0.111788 19.805 0.111788 19.3654 0.38296 19.0942L9.19758 10.2796L0.38296 1.46497C0.111788 1.19379 0.111788 0.754138 0.38296 0.482966C0.654131 0.211794 1.09379 0.211794 1.36496 0.482966L10.4341 9.55214C10.8359 9.9539 10.8359 10.6053 10.4341 11.007L1.36496 20.0762C1.09379 20.3474 0.654131 20.3474 0.38296 20.0762Z" fill="currentColor"></path></svg> */}
      </div>
      <div className="swiper-button-next swiper-button-next-custom">
        {/* <svg class="swiper-navigation-icon" width="11" height="20" viewBox="0 0 11 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0.38296 20.0762C0.111788 19.805 0.111788 19.3654 0.38296 19.0942L9.19758 10.2796L0.38296 1.46497C0.111788 1.19379 0.111788 0.754138 0.38296 0.482966C0.654131 0.211794 1.09379 0.211794 1.36496 0.482966L10.4341 9.55214C10.8359 9.9539 10.8359 10.6053 10.4341 11.007L1.36496 20.0762C1.09379 20.3474 0.654131 20.3474 0.38296 20.0762Z" fill="currentColor"></path></svg> */}
      </div>

      {/* Custom Styles for Swiper Navigation/Pagination to match the theme */}
      <style jsx global>{`
        /* Custom Navigation Arrows */
        .swiper-button-next-custom svg,
        .swiper-button-prev-custom svg {
          display: none !important;
        }

        .swiper-button-next,
        .swiper-button-prev {
          width: 60px !important;
          height: 60px !important;
          background-size: contain !important;
          background-repeat: no-repeat !important;
          background-position: center !important;
          transition: all 0.3s ease !important;
          opacity: 0.8;
        }

        .swiper-button-next::after,
        .swiper-button-prev::after {
          display: none !important;
        }

        .swiper-button-next {
          background-image: url("${arrowRightSrc.src}") !important;
          right: 40px !important;
        }

        .swiper-button-prev {
          background-image: url("${arrowLeftSrc.src}") !important;
          left: 40px !important;
        }

        .swiper-button-next:hover,
        .swiper-button-prev:hover {
          opacity: 1;
          transform: scale(1.1);
        }

        /* Responsive arrows */
        @media (max-width: 768px) {
          .swiper-button-next,
          .swiper-button-prev {
            width: 50px !important;
            height: 50px !important;
          }
          .swiper-button-next {
            right: 20px !important;
          }
          .swiper-button-prev {
            left: 20px !important;
          }
        }

        @media (max-width: 480px) {
          .swiper-button-next,
          .swiper-button-prev {
            width: 40px !important;
            height: 40px !important;
          }
          .swiper-button-next {
            right: 10px !important;
          }
          .swiper-button-prev {
            left: 10px !important;
          }
        }

        /* Pagination Bullets */
        .swiper-pagination-bullet {
          width: 12px;
          height: 12px;
          background: rgba(255, 255, 255, 0.5);
          opacity: 1;
          transition: all 0.3s ease;
        }
        .swiper-pagination-bullet-active {
          background: var(--primary-blue, #1f88c9) !important;
          width: 30px !important;
          border-radius: 6px !important;
        }
        .swiper-pagination-bullet:hover {
          background: white;
        }

        /* Swiper container adjustments */
        .swiper {
          width: 100%;
          height: auto;
        }
      `}</style>
    </div>
  );
}
