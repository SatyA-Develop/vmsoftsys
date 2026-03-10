export interface Project {
  id: number;
  title: string;
  slug: string;
  category: "web" | "mobile" | "marketing" | "cloud";
  client: string;
  image: string;
  shortDesc: string;
  fullDesc: string;
  challenge: string;
  solution: string;
  technologies: string[];
  results: {
    metric1: string;
    metric2: string;
    metric3: string;
  };
  duration: string;
  year: string;
}

export const projects: Project[] = [
  {
    id: 1,
    title: "Healthcare Digital Transformation",
    slug: "healthcare-digital-transformation",
    category: "web",
    client: "Apollo Hospitals",
    image: "/assets/blog1.png",
    shortDesc:
      "Comprehensive patient management system and digital healthcare ecosystem.",
    fullDesc:
      "A complete overhaul of the digital infrastructure for one of India's largest healthcare providers. This project involved building a robust patient portal, real-time consultation scheduling, and secure medical history access.",
    challenge:
      "The existing system was fragmented across different departments and hospitals, leading to data silos and poor user experience for patients.",
    solution:
      "We implemented a centralized React-based dashboard with a Node.js microservices backend, ensuring high availability and HIPAA compliance while providing a seamless appointment booking engine.",
    technologies: ["React", "Node.js", "PostgreSQL", "AWS", "Socket.io"],
    results: {
      metric1: "2M+ Active Patients",
      metric2: "45% Faster Booking",
      metric3: "99.9% Uptime",
    },
    duration: "12 months",
    year: "2024",
  },
  {
    id: 2,
    title: "E-Commerce Growth Strategy",
    slug: "ecommerce-growth-strategy",
    category: "marketing",
    client: "SV Foods",
    image: "/assets/blog2.png",
    shortDesc:
      "Aggressive multi-channel marketing campaign driving record sales.",
    fullDesc:
      "Strategic digital marketing overhaul for a leading food products brand. We implemented a 360-degree approach covering SEO, PPC, and social media engagement to scale their online revenue.",
    challenge:
      "The brand had high-quality products but low online visibility and a high customer acquisition cost.",
    solution:
      "Developed a target-audience-focused SEO roadmap and high-converting Google Ads campaigns. We also revamped their social media presence with video storytelling.",
    technologies: [
      "Google Ads",
      "Facebook Pixel",
      "SEMrush",
      "GSC",
      "Analytics",
    ],
    results: {
      metric1: "300% ROI Increase",
      metric2: "500K Social Reach",
      metric3: "60% Lower CAC",
    },
    duration: "6 months",
    year: "2023",
  },
  {
    id: 3,
    title: "Real Estate Portal UI/UX",
    slug: "real-estate-portal-ui-ux",
    category: "mobile",
    client: "PropertyPro Bangalore",
    image: "/assets/result-drive.png",
    shortDesc:
      "Mobile-first property search experience with interactive map integration.",
    fullDesc:
      "High-performance mobile application design and development for a premier real estate aggregator in Bangalore, focusing on speed and intuitive property discovery.",
    challenge:
      "Users found property searching cumbersome on mobile devices due to slow loading maps and unintuitive filters.",
    solution:
      "Built a Flutter-based mobile app with an optimized Mapbox integration and a custom filtering engine that provides instant results.",
    technologies: ["Flutter", "Firebase", "Mapbox", "Node.js", "Redis"],
    results: {
      metric1: "100K+ Mobile Users",
      metric2: "85% App Retention",
      metric3: "4.8 Star Rating",
    },
    duration: "10 months",
    year: "2023",
  },
  {
    id: 4,
    title: "FinTech Cloud Migration",
    slug: "fintech-cloud-migration",
    category: "cloud",
    client: "Global Finance Corp",
    image: "/assets/banner-about.png",
    shortDesc:
      "Zero-downtime migration of legacy banking systems to AWS infrastructure.",
    fullDesc:
      "Modernizing the core infrastructure of a financial services firm, moving from on-premise servers to a scalable, secure, and compliant cloud environment.",
    challenge:
      "Managing a migration of monolithic legacy code with decades of financial data while maintaining strict security and 100% availability.",
    solution:
      "Used Docker for containerization and Terraform for infrastructure-as-code. Implemented a blue-green deployment strategy to ensure zero downtime during transition.",
    technologies: ["AWS", "Terraform", "Docker", "Kubernetes", "Jenkins"],
    results: {
      metric1: "40% Cost Reduction",
      metric2: "Zero Security Flags",
      metric3: "10x Scalability",
    },
    duration: "8 months",
    year: "2024",
  },
  {
    id: 5,
    title: "EduTech Learning Platform",
    slug: "edutech-learning-platform",
    category: "web",
    client: "Trustwell Learning",
    image: "/assets/welcome-vm.png",
    shortDesc:
      "LMS platform with interactive assessment and live class integration.",
    fullDesc:
      "End-to-end development of a learning management system that handles thousands of concurrent students per live session with interactive video features.",
    challenge:
      "Standard LMS tools weren't flexible enough for the client's custom curriculum and required high-latency video solutions.",
    solution:
      "Developed a custom Next.js application with a secure video layer using WebRTC and an interactive quiz engine.",
    technologies: ["Next.js", "WebRTC", "Mux Video", "MongoDB", "Node.js"],
    results: {
      metric1: "50K active students",
      metric2: "95% Satisfaction",
      metric3: "2M mins streamed",
    },
    duration: "7 months",
    year: "2022",
  },
  {
    id: 6,
    title: "Hospitality Management System",
    slug: "hospitality-management-system",
    category: "web",
    client: "Luxury Stay Group",
    image: "/assets/blog1.png",
    shortDesc:
      "Integrated booking and property management system for premium hotels.",
    fullDesc:
      "A centralized platform to manage bookings, inventory, and guest services across multiple properties with integrated payment gateways.",
    challenge:
      "Over-booking issues and manual synchronization across property management systems were leading to guest dissatisfaction.",
    solution:
      "Built a custom ERP solution with real-time sync across OTAs (Online Travel Agencies) and a high-performance booking engine.",
    technologies: ["React", "GraphQL", "Node.js", "Stripe", "AWS"],
    results: {
      metric1: "+25% Bookings",
      metric2: "Zero Overbookings",
      metric3: "30% Staff Efficiency",
    },
    duration: "9 months",
    year: "2023",
  },
];

export const getProjectBySlug = (slug: string): Project | undefined => {
  return projects.find((project) => project.slug === slug);
};

export const getProjectsByCategory = (category: string): Project[] => {
  if (category === "all") return projects;
  return projects.filter((project) => project.category === category);
};
