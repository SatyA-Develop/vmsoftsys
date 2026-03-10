export interface FAQ {
  question: string;
  answer: string;
}

export interface Service {
  title: string;
  desc: string;
  shortDesc?: string;
  fullDesc?: string;
  icon: string;
  slug: string;
  link: string;
  image?: string;
  bannerImage?: string;
  features?: string[];
  technologies?: string[];
  faqs?: FAQ[];
}

export const services: Service[] = [
  {
    title: "Content Writing Services Bangalore",
    desc: "Engage your audience with highly researched and tailored content writing services.",
    shortDesc:
      "Strategic content creation that educates, inspires, and converts your target audience.",
    fullDesc:
      "Content is the fuel for your digital marketing engine. We create high-quality, SEO-optimized content that addresses your customers' pain points and positions your brand as an authority.",
    icon: "/assets/content-market.png",
    slug: "content-writing-services-bangalore",
    link: "/services/content-writing-services-bangalore",
    image: "/assets/services/content-writing-service.png",
    bannerImage: "/assets/services/content-writing-banner.png",
    features: ["Blog Writing", "Copywriting", "Whitepapers", "Email Marketing"],
  },
  {
    title: "Conversion Rate Optimization Bangalore",
    desc: "Turn your website visitors into paying customers with data-driven CRO strategies.",
    shortDesc:
      "Boost your conversions and maximize the value of your existing traffic.",
    fullDesc:
      "We analyze user behavior and optimize your landing pages to ensure maximum conversions. Through A/B testing and friction reduction, we turn more clicks into customers.",
    icon: "/assets/orm.png",
    slug: "conversion-rate-optimization-bangalore",
    link: "/services/conversion-rate-optimization-bangalore",
    image: "/assets/services/cro-service.png",
    bannerImage: "/assets/services/cro-banner.png",
    features: [
      "A/B Testing",
      "User Behavior Analysis",
      "Landing Page Optimization",
      "Funnel Optimization",
    ],
  },
  {
    title: "Digital Marketing Agency Bangalore",
    desc: "Comprehensive digital marketing solutions to elevate your brand's online presence.",
    shortDesc:
      "End-to-end digital marketing strategies for sustainable business growth.",
    fullDesc:
      "We provide an integrated approach to digital marketing covering search, social, and content. Our campaigns are designed to build brand awareness, drive traffic, and generate high-quality leads.",
    icon: "/assets/sem.png",
    slug: "digital-marketing-agency-bangalore",
    link: "/services/digital-marketing-agency-bangalore",
    image: "/assets/services/technology.png",
    bannerImage: "/assets/services/technology.png",
    features: [
      "Strategy Development",
      "Campaign Management",
      "Analytics & Reporting",
      "Brand Building",
    ],
  },
  {
    title: "Link Building Services Bangalore",
    desc: "Acquire high-quality backlinks to boost your website's domain authority and search rankings.",
    shortDesc:
      "White-hat link building to establish your website's credibility and authority.",
    fullDesc:
      "Our link building campaigns focus on acquiring contextual, high-authority backlinks from relevant websites. We strictly follow white-hat techniques to ensure long-term and safe SEO growth.",
    icon: "/assets/seo.png",
    slug: "link-building-services-bangalore",
    link: "/services/link-building-services-bangalore",
    image: "/assets/services/link-service.png",
    bannerImage: "/assets/services/link-banner.png",
    features: [
      "Guest Posting",
      "Outreach Campaigns",
      "Broken Link Building",
      "Digital PR",
    ],
  },
  {
    title: "PPC Services Bangalore",
    desc: "Instant visibility and targeted traffic with expertly managed Pay-Per-Click advertising.",
    shortDesc:
      "Drive immediate traffic and high-quality leads with targeted paid search campaigns.",
    fullDesc:
      "Maximize your ROI with highly optimized PPC campaigns. We handle keyword bidding, ad copy creation, and landing page optimization to ensure every click counts.",
    icon: "/assets/sem.png",
    slug: "ppc-services-bangalore",
    link: "/services/ppc-services-bangalore",
    image: "/assets/services/ppc-service.png",
    bannerImage: "/assets/services/ppc-banner.png",
    features: [
      "Google Ads",
      "Remarketing",
      "Display Advertising",
      "Shopping Ads",
    ],
  },
  {
    title: "SEO Agency in Bangalore",
    desc: "Dominate search engine results with our proven, white-hat SEO strategies.",
    shortDesc:
      "Boost your organic visibility and drive sustainable traffic with top-tier SEO.",
    fullDesc:
      "Our SEO services are built on technical excellence and quality content. We optimize your website to rank higher for targeted keywords, driving consistent and valuable organic traffic.",
    icon: "/assets/seo.png",
    slug: "seo-agency-in-bangalore",
    link: "/services/seo-agency-in-bangalore",
    image: "/assets/services/seo-service.png",
    bannerImage: "/assets/services/SEO-banner.png",
    features: [
      "Keyword Research",
      "On-Page SEO",
      "Technical SEO Audit",
      "Local SEO",
    ],
  },
  {
    title: "Social Media Marketing Bangalore",
    desc: "Build a vibrant community and engage your audience across all major social platforms.",
    shortDesc:
      "Create meaningful connections with your target audience through social media.",
    fullDesc:
      "We create compelling social media campaigns that resonate with your audience. From Instagram to LinkedIn, we manage your presence to boost brand loyalty and drive engagement.",
    icon: "/assets/social-media.png",
    slug: "social-media-marketing-bangalore",
    link: "/services/social-media-marketing-bangalore",
    image: "/assets/services/smm-service.png",
    bannerImage: "/assets/services/smm-banner.png",
    features: [
      "Content Creation",
      "Community Management",
      "Social Advertising",
      "Influencer Marketing",
    ],
  },
  {
    title: "UI UX Design Services Bangalore",
    desc: "User-centric designs that blend aesthetic beauty with seamless, intuitive functionality.",
    shortDesc:
      "Crafting digital experiences that delight users and drive conversions.",
    fullDesc:
      "Design isn't just about looks—it's about how it works. Our UI/UX team designs friction-free user journeys that engage visitors and guide them effortlessly toward conversion.",
    icon: "/assets/ui-ux.png",
    slug: "ui-ux-design-services-bangalore",
    link: "/services/ui-ux-design-services-bangalore",
    image: "/assets/services/ui-ux-service.png",
    bannerImage: "/assets/services/ui-ux-banner.png",
    features: ["User Research", "Wireframing", "Prototyping", "Visual Design"],
  },
  {
    title: "Website Design Development Bangalore",
    desc: "Custom, responsive websites built with modern technologies for speed and scalability.",
    shortDesc:
      "High-performance web solutions engineered for optimal user experience and growth.",
    fullDesc:
      "Your website is your digital storefront. We build responsive, fast-loading, and secure websites tailored to your specific business needs, ensuring a solid foundation for your digital growth.",
    icon: "/assets/web-dev.png",
    slug: "website-design-development-bangalore",
    link: "/services/website-design-development-bangalore",
    image: "/assets/services/website-design-development.png",
    bannerImage: "/assets/services/website-design-development-featured.png",
    features: [
      "Custom Web Apps",
      "E-commerce Solutions",
      "CMS Integration",
      "Responsive Design",
    ],
  },
];

export const getServiceBySlug = (slug: string) => {
  return services.find((s) => s.slug === slug);
};
