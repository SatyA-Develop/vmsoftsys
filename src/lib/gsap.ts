import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

// Register ScrollTrigger plugin
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export const useGSAP = () => {
  useEffect(() => {
    // Refresh ScrollTrigger on mount
    ScrollTrigger.refresh();

    return () => {
      // Clean up ScrollTrigger instances
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);
};

// Fade In Up Animation
export const fadeInUp = (element: string | Element, options = {}) => {
  const defaults = {
    y: 60,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: element,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  };

  return gsap.from(element, { ...defaults, ...options });
};

// Fade In Left Animation
export const fadeInLeft = (element: string | Element, options = {}) => {
  const defaults = {
    x: -60,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: element,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  };

  return gsap.from(element, { ...defaults, ...options });
};

// Fade In Right Animation
export const fadeInRight = (element: string | Element, options = {}) => {
  const defaults = {
    x: 60,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: element,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  };

  return gsap.from(element, { ...defaults, ...options });
};

// Scale In Animation
export const scaleIn = (element: string | Element, options = {}) => {
  const defaults = {
    scale: 0.8,
    opacity: 0,
    duration: 0.8,
    ease: "back.out(1.7)",
    scrollTrigger: {
      trigger: element,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  };

  return gsap.from(element, { ...defaults, ...options });
};

// Stagger Animation for multiple elements
export const staggerFadeIn = (elements: string, options = {}) => {
  const defaults = {
    y: 40,
    opacity: 0,
    duration: 0.8,
    stagger: 0.2,
    ease: "power3.out",
    scrollTrigger: {
      trigger: elements,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  };

  return gsap.from(elements, { ...defaults, ...options });
};

// Parallax Effect
export const parallax = (element: string | Element, speed = 0.5) => {
  return gsap.to(element, {
    y: () => window.innerHeight * speed,
    ease: "none",
    scrollTrigger: {
      trigger: element,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
    },
  });
};

// Counter Animation
export const animateCounter = (
  element: string | Element,
  endValue: number,
  options = {},
) => {
  const defaults = {
    duration: 2,
    ease: "power2.out",
    scrollTrigger: {
      trigger: element,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  };

  const obj = { value: 0 };

  return gsap.to(obj, {
    ...defaults,
    ...options,
    value: endValue,
    onUpdate: () => {
      if (typeof element === "string") {
        const el = document.querySelector(element);
        if (el) el.textContent = Math.round(obj.value).toString();
      } else {
        element.textContent = Math.round(obj.value).toString();
      }
    },
  });
};

// Reveal Animation (like curtain opening)
export const reveal = (element: string | Element, options = {}) => {
  const defaults = {
    clipPath: "inset(0 100% 0 0)",
    duration: 1.2,
    ease: "power4.inOut",
    scrollTrigger: {
      trigger: element,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  };

  return gsap.from(element, { ...defaults, ...options });
};

// Rotate In Animation
export const rotateIn = (element: string | Element, options = {}) => {
  const defaults = {
    rotation: 180,
    opacity: 0,
    duration: 1,
    ease: "back.out(1.7)",
    scrollTrigger: {
      trigger: element,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  };

  return gsap.from(element, { ...defaults, ...options });
};

// Slide In Animation
export const slideIn = (
  element: string | Element,
  direction: "left" | "right" | "top" | "bottom" = "bottom",
  options = {},
) => {
  const directions = {
    left: { x: -100 },
    right: { x: 100 },
    top: { y: -100 },
    bottom: { y: 100 },
  };

  const defaults = {
    ...directions[direction],
    opacity: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: element,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  };

  return gsap.from(element, { ...defaults, ...options });
};

export { gsap, ScrollTrigger };
