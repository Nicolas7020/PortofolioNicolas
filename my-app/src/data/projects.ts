import type { ShapeName } from "@/lib/shapes";

interface ProjectBase {
  id: string;
  title: string;
  description: string;
  stack?: string[];
  link: { href: string; label: string };
}

export interface FeaturedProject extends ProjectBase {
  /** One sentence, shown over the 3D model */
  pitch: string;
  shape: ShapeName;
  built: string[];
  stack: string[];
  image: { src: string; width: number; height: number; alt: string };
}

/** Each gets a 3D panel and a full section. */
export const featured: FeaturedProject[] = [
  {
    id: "midhub",
    title: "MidHub.ID",
    pitch: "Indonesia's heavy equipment marketplace. I co-built the web app and designed its first interface.",
    description:
      "MidHub connects buyers and sellers of heavy equipment across construction and industry. As one of three frontend engineers, I designed the initial UI/UX, built the component library, and helped ship more than 15 feature modules.",
    built: [
      "Authentication",
      "Equipment listings",
      "Search and filtering",
      "Real-time chat",
      "Midtrans payments",
      "English and Indonesian",
    ],
    stack: ["Next.js", "React 19", "TypeScript", "Tailwind CSS", "Socket.IO", "Midtrans"],
    shape: "excavator",
    image: {
      src: "/work/midhub.jpg",
      width: 2400,
      height: 1321,
      alt: "MidHub.ID homepage with category search, location picker, and a heavy equipment banner",
    },
    link: { href: "https://midhub.id", label: "Visit midhub.id" },
  },
  {
    id: "arkato",
    title: "Uniteda Arkato",
    pitch: "Company site and admin panel for a heavy equipment rental firm founded in 1991.",
    description:
      "Uniteda Arkato rents and manages heavy equipment fleets across Indonesia. I moved the company site from CodeIgniter 3 to Next.js and built the admin panel its team uses to update the content.",
    built: [
      "Company and service pages",
      "Articles",
      "Content admin panel",
      "English and Indonesian",
      "Search engine setup",
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "next-intl"],
    shape: "truck",
    image: {
      src: "/work/arkato.jpg",
      width: 2000,
      height: 1115,
      alt: "Uniteda Arkato homepage with a headline over a photo of two bulldozers clearing land",
    },
    link: { href: "https://arkato.com", label: "Visit arkato.com" },
  },
  {
    id: "siaptpb",
    title: "SiapTPB",
    pitch: "Learning platform that gets first-year ITB students through math, physics, and chemistry.",
    description:
      "SiapTPB is a subscription platform for ITB's shared first year, with lessons by chapter and worked solutions to past exams. As CTO and co-founder, I built the web frontend, run its deployment pipeline, and lead the Flutter app. It has 150+ registered users.",
    built: [
      "Course catalog",
      "Video lessons",
      "Student dashboard",
      "Discussion forum",
      "Mentor profiles",
      "Midtrans subscriptions",
      "CI and Docker deployment",
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "Flutter", "Docker", "GitHub Actions"],
    shape: "book",
    image: {
      src: "/work/siaptpb.jpg",
      width: 2000,
      height: 1250,
      alt: "SiapTPB homepage with a student holding a textbook and laptop on a blue background",
    },
    link: { href: "https://siaptpb.com", label: "Visit siaptpb.com" },
  },
];

export const otherProjects: ProjectBase[] = [
  {
    id: "burncup",
    title: "Burncup",
    description:
      "Competition platform for BINUS Bekasi's annual five-day festival. I built the frontend for registration, payments, and team management.",
    link: { href: "https://burncup.com", label: "Visit burncup.com" },
  },
  {
    id: "ai-classroom",
    title: "AI Classroom Monitor",
    description:
      "Recognizes each student's face, classifies what they are doing, and writes the results to an Excel report.",
    stack: ["Python", "CNN", "OpenCV"],
    link: { href: "https://github.com/Nicolas7020/IntelligentClassroomSystem", label: "View code on GitHub" },
  },
];
