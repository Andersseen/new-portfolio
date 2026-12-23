import type { PortfolioItem } from "./portfolio.types";

import falcotechImage from "../../assets/projects/falcotech.webp";
import beautylineImage from "../../assets/projects/beautyline.webp";
import palomamoleroImage from "../../assets/projects/palomamolero.webp";
import soulalegriaImage from "../../assets/projects/soulalegria.webp";
import mrgdevelopsImage from "../../assets/projects/mrgdevelops.webp";

/** Copy that may not be in Glossa yet: Etyma answers a missing key with the key itself. */
const optional = (tr: (key: string) => string, key: string): string => {
  const text = tr(key);
  return text === key ? "" : text;
};

export const getPortfolioItems = (
  tr: (key: string) => string,
  articles?: { title: string; description: string; url: string }[],
): PortfolioItem[] => [
  {
    id: "projects",
    type: "projects",
    title: tr("portfolio.projects.title"),
    description: tr("portfolio.projects.description"),
    content: [],
    details: [
      {
        title: tr("portfolio.projects.falcotech.title"),
        role: "Full Stack Developer",
        description: tr("portfolio.projects.falcotech.description"),
        tech: ["Web Development", "Company Website", "Astro"],
        link: "https://www.falcotech.es/",
        image: {
          src: falcotechImage,
          width: 1280,
          height: 800,
          alt: tr("portfolio.projects.falcotech.title"),
        },
      },
      {
        title: tr("portfolio.projects.beautyline.title"),
        role: "Frontend Developer",
        description: tr("portfolio.projects.beautyline.description"),
        tech: ["Next.js", "Beauty Center"],
        link: "https://www.beauty-line-esthetic.es/",
        image: {
          src: beautylineImage,
          width: 1280,
          height: 800,
          alt: tr("portfolio.projects.beautyline.title"),
        },
      },
      {
        title: tr("portfolio.projects.palomamolero.title"),
        role: "Web Developer",
        description: tr("portfolio.projects.palomamolero.description"),
        tech: ["Beauty Center", "Next.js", "Gallery"],
        link: "https://www.palomamolero.com/",
        image: {
          src: palomamoleroImage,
          width: 1280,
          height: 800,
          alt: tr("portfolio.projects.palomamolero.title"),
        },
      },
      {
        title: tr("portfolio.projects.soulalegria.title"),
        role: "Lead Developer",
        description: tr("portfolio.projects.soulalegria.description"),
        tech: ["Next.js", "Company Website"],
        link: "https://www.soulalegria.com/",
        image: {
          src: soulalegriaImage,
          width: 1280,
          height: 800,
          alt: tr("portfolio.projects.soulalegria.title"),
        },
      },
      {
        title: tr("portfolio.projects.mrgdevelops.title"),
        role: "Full Stack Developer",
        description: tr("portfolio.projects.mrgdevelops.description"),
        tech: ["Cloud", "Astro", "Startup"],
        link: "https://www.mrgdevelops.com/",
        image: {
          src: mrgdevelopsImage,
          width: 1280,
          height: 800,
          alt: tr("portfolio.projects.mrgdevelops.title"),
        },
      },
    ],
    colSpan: "col-span-2",
  },
  {
    id: "community",
    type: "community",
    title: tr("portfolio.community.title"),
    description: tr("portfolio.community.description"),
    details: {
      items: [
        // Projects
        {
          role: "Creator & Maintainer",
          organization: tr("portfolio.community.forgecms.title"),
          icon: "cube",
          description: tr("portfolio.community.forgecms.description"),
          repoUrl: "https://github.com/Andersseen/ForgeCMS",
          demoUrl: "https://forgecms.dev/",
          category: "projects",
        },
        {
          role: "Creator & Maintainer",
          organization: tr("portfolio.community.voltui.title"),
          icon: "bolt",
          description: tr("portfolio.community.voltui.description"),
          repoUrl: "https://github.com/Andersseen/volt-ui",
          demoUrl: "https://voltui.dev/",
          category: "projects",
        },
        {
          role: "Creator & Maintainer",
          organization: tr("portfolio.community.doqs.title"),
          icon: "book",
          description: tr("portfolio.community.doqs.description"),
          repoUrl: "https://github.com/Andersseen/doqs",
          demoUrl: "https://doqs.andersseen.dev/",
          category: "projects",
        },
        {
          role: "Creator & Maintainer",
          organization: tr("portfolio.community.etyma.title"),
          icon: "language",
          description: tr("portfolio.community.etyma.description"),
          repoUrl: "https://github.com/Andersseen/etyma",
          demoUrl: "https://etyma.andersseen.dev/",
          category: "projects",
        },
        {
          role: "Creator & Maintainer",
          organization: tr("portfolio.community.movement.title"),
          icon: "cursor",
          description: tr("portfolio.community.movement.description"),
          repoUrl: "https://github.com/Andersseen/angular-movement",
          demoUrl: "https://angular-movement.pages.dev/",
          category: "projects",
        },
        {
          role: "Creator & Maintainer",
          organization: tr("portfolio.community.quartz.title"),
          icon: "gem",
          description: tr("portfolio.community.quartz.description"),
          repoUrl: "https://github.com/Andersseen/quartz",
          demoUrl: "https://quartz-headless.andersseen.dev/",
          category: "projects",
        },
        {
          role: "Creator & Maintainer",
          organization: tr("portfolio.community.palette.title"),
          icon: "swatch",
          description: tr("portfolio.community.palette.description"),
          repoUrl: "https://github.com/Andersseen/palette-crafter",
          demoUrl: "https://palette-crafter.andersseen.dev/",
          category: "projects",
        },
        {
          role: "Creator",
          organization: tr("portfolio.community.cvbuilder.title"),
          icon: "document",
          description: tr("portfolio.community.cvbuilder.description"),
          repoUrl: "https://github.com/Andersseen/cv-builder",
          demoUrl: "https://andersseen-cv-builder.vercel.app/",
          category: "projects",
        },
        // Games
        {
          role: "Creator",
          organization: tr("portfolio.community.pokegame.title"),
          icon: "puzzle",
          description: tr("portfolio.community.pokegame.description"),
          repoUrl: "https://github.com/Andersseen/poke_game",
          demoUrl: "https://andersseen-poke-game.vercel.app/",
          category: "games",
        },
        {
          role: "Creator",
          organization: "Duel of Factions",
          icon: "cards",
          description: optional(tr, "portfolio.community.duelOfFactions.description"),
          repoUrl: "https://github.com/Andersseen/duel-of-factions",
          demoUrl: "https://duel-of-factions.andersseen.dev/",
          category: "games",
        },
        // Templates
        {
          role: "Creator",
          organization: tr("portfolio.community.nextLanding.title"),
          icon: "window",
          description: tr("portfolio.community.nextLanding.description"),
          repoUrl: "",
          demoUrl: "https://web-landing-boilerplate.vercel.app/",
          category: "templates",
        },
        {
          role: "Creator",
          organization: tr("portfolio.community.angularPortfolio.title"),
          icon: "window",
          description: tr("portfolio.community.angularPortfolio.description"),
          repoUrl: "",
          demoUrl: "https://angular-portfolio-tawny.vercel.app",
          category: "templates",
        },
        {
          role: "Creator",
          organization: tr("portfolio.community.modernPortfolio.title"),
          icon: "window",
          description: tr("portfolio.community.modernPortfolio.description"),
          repoUrl: "",
          demoUrl: "https://andersseen-modern-portfolio.vercel.app/",
          category: "templates",
        },
        {
          role: "Creator",
          organization: tr("portfolio.community.photoFolio.title"),
          icon: "photo",
          description: tr("portfolio.community.photoFolio.description"),
          repoUrl: "",
          demoUrl: "https://photo-folio.pages.dev",
          category: "templates",
        },
        {
          role: "Creator",
          organization: tr("portfolio.community.coolPortfolio.title"),
          icon: "window",
          description: tr("portfolio.community.coolPortfolio.description"),
          repoUrl: "",
          demoUrl: "https://andersseen-hr-portfolio.vercel.app/",
          category: "templates",
        },
      ],
      labels: {
        projectsTab: tr("portfolio.community.tabs.projects"),
        templatesTab: tr("portfolio.community.tabs.templates"),
        gamesTab: tr("portfolio.community.tabs.games"),
        liveDemo: tr("portfolio.community.liveDemo"),
        githubRepo: tr("portfolio.community.githubRepo"),
        viewProject: tr("portfolio.community.viewProject"),
      },
    },
    colSpan: "col-span-1",
  },
  {
    id: "design",
    type: "design",
    title: tr("portfolio.design.title"),
    description: tr("portfolio.design.description"),
    // The author's own Angular ecosystem, which this site is built with.
    details: [
      {
        title: "@voltui/components",
        icon: "bolt",
        description: tr("portfolio.community.voltui.description"),
        url: "https://voltui.dev/",
      },
      {
        title: "angular-movement",
        icon: "cursor",
        description: tr("portfolio.community.movement.description"),
        url: "https://angular-movement.andersseen.dev/",
      },
      {
        title: "lumen-icons",
        icon: "sparkles",
        description: tr("portfolio.design.icon"),
        url: "https://lumen-icons.andersseen.dev/",
      },
      {
        title: "@etyma/core",
        icon: "language",
        description: tr("portfolio.community.etyma.description"),
        url: "https://etyma.andersseen.dev/",
      },
    ],
    colSpan: "col-span-1",
  },
  {
    id: "social",
    type: "social",
    title: tr("portfolio.social.title"),

    content: [
      {
        label: "GitHub",
        url: "https://github.com/andersseen",
        icon: "github",
        color: "primary",
      },
      {
        label: "GitLab",
        url: "https://gitlab.com/Andersseen",
        icon: "repo",
        color: "warning",
      },
      {
        label: "Medium",
        url: "https://medium.com/@andriipap",
        icon: "pencil",
        color: "accent",
      },
      {
        label: "Blog",
        url: "https://andersseen.dev/",
        icon: "rss",
        color: "primary",
      },
    ],
    colSpan: "col-span-1",
  },
  {
    id: "services",
    type: "services",
    title: tr("portfolio.services.title"),
    description: tr("portfolio.services.description"),
    content: [
      {
        text: tr("portfolio.services.web"),
        icon: "code",
        details: tr("portfolio.services.webDescription"),
      },
      {
        text: tr("portfolio.services.desktop"),
        icon: "monitor",
        details: tr("portfolio.services.desktopDescription"),
      },
      {
        text: tr("portfolio.services.uiux"),
        icon: "swatch",
        details: tr("portfolio.services.uiuxDescription"),
      },
      {
        text: tr("portfolio.services.devops"),
        icon: "cloud",
        details: tr("portfolio.services.devopsDescription"),
      },
    ],
    details: [
      {
        text: tr("portfolio.services.web"),
        icon: "code",
        details: tr("portfolio.services.webDetails"),
      },
      {
        text: tr("portfolio.services.desktop"),
        icon: "monitor",
        details: tr("portfolio.services.desktopDetails"),
      },
      {
        text: tr("portfolio.services.uiux"),
        icon: "swatch",
        details: tr("portfolio.services.uiuxDetails"),
      },
      {
        text: tr("portfolio.services.devops"),
        icon: "cloud",
        details: tr("portfolio.services.devopsDetails"),
      },
    ],
    colSpan: "col-span-1",
  },
  {
    id: "stack",
    type: "stack",
    title: tr("portfolio.stack.title"),
    description: tr("portfolio.stack.description"),
    content: [
      { name: "Angular", icon: "shield" },
      { name: "React", icon: "gem" },
      { name: "TypeScript", icon: "code" },
      { name: "Tailwind", icon: "brush" },
      { name: "NestJS", icon: "servers" },
      { name: "Node.js", icon: "terminal" },
      { name: "Next.js", icon: "window" },
      { name: "PostgreSQL", icon: "database" },
      { name: "Docker", icon: "package" },
      { name: "Cloudflare", icon: "cloud" },
      { name: "Vite", icon: "bolt" },
      { name: "Redis", icon: "chip" },
    ],
    details: {
      categories: [
        {
          name: "Frontend",
          items: [
            { name: "Vite", icon: "bolt" },
            { name: "Next.js", icon: "window" },
            { name: "Angular", icon: "shield" },
            { name: "Nx", icon: "puzzle" },
            { name: "TypeScript", icon: "code" },
            { name: "Tailwind", icon: "brush" },
          ],
        },
        {
          name: "Backend",
          items: [
            { name: "NestJS", icon: "servers" },
            { name: "Express", icon: "server" },
            { name: "Node.js", icon: "terminal" },
            { name: "PostgreSQL", icon: "database" },
            { name: "Redis", icon: "chip" },
          ],
        },
        {
          name: "DevOps",
          items: [
            { name: "Cloudflare", icon: "cloud" },
            { name: "Kubernetes", icon: "helm" },
            { name: "Nginx", icon: "proxy" },
            { name: "Docker", icon: "package" },
            { name: "CI/CD", icon: "pipeline" },
          ],
        },
      ],
    },
    colSpan: "col-span-1",
  },
  {
    id: "articles",
    type: "articles",
    title: tr("portfolio.articles.title"),
    description: tr("portfolio.articles.description"),
    details: {
      articles:
        articles && articles.length > 0
          ? articles
          : [
              {
                title: tr("portfolio.articles.material_blocks"),
                description: tr("portfolio.articles.material_desc"),
                url: "https://medium.com/@andriipap",
              },
              {
                title: tr("portfolio.articles.switch_map"),
                description: tr("portfolio.articles.switch_desc"),
                url: "https://medium.com/@andriipap",
              },
              {
                title: tr("portfolio.articles.textarea"),
                description: tr("portfolio.articles.textarea_desc"),
                url: "https://medium.com/@andriipap",
              },
            ],
      labels: {
        heading: tr("portfolio.articles.latestInsights"),
        viewMore: tr("portfolio.articles.viewMore"),
        noArticles: tr("portfolio.articles.noArticles"),
        blogMessage: tr("portfolio.articles.blogMessage"),
      },
      viewMoreUrl: "https://andersseen.dev/",
    },
    colSpan: "col-span-2",
  },
];

export const aboutMeData = (tr: (key: string) => string): PortfolioItem => ({
  id: "about-me-modal",
  type: "about",
  title: tr("portfolio.aboutMe.title"),
  description: tr("portfolio.aboutMe.description"),
  details: {
    title: tr("portfolio.aboutMe.hello"),
    bio: [tr("portfolio.aboutMe.bio1"), tr("portfolio.aboutMe.bio2")],
    philosophy: tr("portfolio.aboutMe.philosophy"),
    goal: tr("portfolio.aboutMe.goal"),
    social: [
      {
        label: "GitHub",
        url: "https://github.com/andersseen",
        icon: "github",
        color: "primary",
      },
      {
        label: "GitLab",
        url: "https://gitlab.com/Andersseen",
        icon: "repo",
        color: "warning",
      },
      {
        label: "Medium",
        url: "https://medium.com/@andriipap",
        icon: "pencil",
        color: "accent",
      },
      {
        label: "Blog",
        url: "https://andersseen.dev/",
        icon: "rss",
        color: "primary",
      },
    ],
  },
  colSpan: "col-span-1",
});
