export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  category: string;
  readTime: string;
  image?: string;
}

export const blogPosts: BlogPost[] = [
  {
    id: 1,
    title: "5 Digital Marketing Practices For the Healthcare Industry",
    slug: "5-digital-marketing-practices-for-the-healthcare-industry",
    excerpt:
      "To gain more attention, every single industry is taking the assistance of digital marketing to get ahead in the race. Healthcare industry is no exception.",
    content:
      "We all know how the healthcare industry is getting competitive with every passing day. To gain more attention, every single industry is taking the assistance of digital marketing to get ahead in the race...",
    author: "VM SoftSys",
    date: "Feb 15, 2026",
    category: "Healthcare",
    readTime: "4 min read",
    image: "/assets/blog-image-1.jpg",
  },
  {
    id: 2,
    title: "7 Noticeable Digital Marketing Practices to Follow This Year",
    slug: "7-noticeable-digital-marketing-practices-to-follow-this-year",
    excerpt:
      "The demand for digital agencies is getting higher with every passing day. Explore the top practices to stay relevant.",
    content:
      "We all know how the demand for digital agencies is getting higher with every passing day. Today, businesses are competing online literally on every channel available online...",
    author: "VM SoftSys",
    date: "Feb 12, 2026",
    category: "Digital Marketing",
    readTime: "6 min read",
    image: "/assets/blog-image-2.jpg",
  },
  {
    id: 3,
    title: "The Importance of SEO in Modern Business Strategy",
    slug: "importance-of-seo",
    excerpt:
      "Why your business needs to be on the first page of Google to attract more traffic and generate quality leads.",
    content:
      "SEO is the backbone of digital visibility. In this article, we discuss why being ranked on the first page of Google is crucial for your business growth...",
    author: "VM SoftSys",
    date: "Feb 10, 2026",
    category: "SEO",
    readTime: "5 min read",
    image: "/assets/blog-image-3.jpg",
  },
];

export const getPostBySlug = (slug: string): BlogPost | undefined => {
  return blogPosts.find((post) => post.slug === slug);
};

export const getRecentPosts = (limit: number = 3): BlogPost[] => {
  return [...blogPosts]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
};
