import ProjectDetailClient from './ProjectDetailClient';
import { getProjectsJson, getProjects } from '@/lib/wordpress';

export async function generateStaticParams() {
  let allSlugs: { slug: string }[] = [];

  // 1. Fetch JSON-based projects
  try {
    const projectsJson = await getProjectsJson();
    if (Array.isArray(projectsJson)) {
      projectsJson.forEach((p: any) => {
        if (p.slug) allSlugs.push({ slug: p.slug });
      });
    }
  } catch (error) {
    console.error("Failed to fetch projects JSON for static params:", error);
  }

  // 2. Fetch standard WP projects
  try {
    const wpProjects = await getProjects();
    if (Array.isArray(wpProjects)) {
      wpProjects.forEach((p: any) => {
        if (p.slug) allSlugs.push({ slug: p.slug });
      });
    }
  } catch (error) {
    console.error("Failed to fetch standard WP projects for static params:", error);
  }
  
  // Deduplicate and return
  const uniqueSlugs = Array.from(new Set(allSlugs.map(s => s.slug))).map(slug => ({ slug }));
  
  if (uniqueSlugs.length === 0) {
    return [{ slug: 'fallback' }];
  }
  
  return uniqueSlugs;
}

export default async function ProjectDetailPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  return <ProjectDetailClient slug={slug} />;
}

