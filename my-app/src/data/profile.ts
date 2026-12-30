export const profile = {
  name: "Nicolas Maulana",
  fullName: "Nicolas Maulana SS",
  role: "Software Engineer",
  email: "nicolasmaulanass@gmail.com",
  phone: "+62 819 1502 0705",
  location: "Jabodetabek, Indonesia · UTC+7",
  github: "https://github.com/Nicolas7020",
  linkedin: "https://www.linkedin.com/in/nicolas-maulana-ss-a76690285",
  cvUrl: "https://drive.google.com/file/d/1utcv_vHJNUOEsaNkhe-FxRT8t2BHpLKW/view?usp=sharing",
};

export interface JourneyItem {
  period: string;
  title: string;
  org: string;
  description: string;
}

export const journey: JourneyItem[] = [
  {
    period: "Jul 2025 to now",
    title: "Software Engineer",
    org: "MidHub, Jakarta",
    description:
      "Co-built the web app of Indonesia's heavy equipment marketplace as one of three frontend engineers, shipping 15+ feature modules. Designed its initial UI/UX, built the reusable component library, and led the search visibility work.",
  },
  {
    period: "Feb 2026 to now",
    title: "CTO and Co-Founder",
    org: "SiapTPB",
    description:
      "Co-founded a learning platform for first-year ITB students and helped grow it to 150+ registered users. I set the technical direction, own the web frontend and its deployment, and lead the Flutter app.",
  },
  {
    period: "Jun to Dec 2026",
    title: "Frontend Developer, freelance",
    org: "PT. Uniteda Arkato, Jakarta",
    description:
      "Rebuilt the company website, moving it from CodeIgniter 3 to Next.js, and built the admin panel that lets the team manage products, services, and page content without a developer.",
  },
  {
    period: "Mar 2025 to Feb 2026",
    title: "Web Developer Activist",
    org: "HIMTI BINUS University",
    description:
      "Developed and maintained the organization's web presence and digital infrastructure. Previously served across the Events, Publication & Marketing, and Fundraising divisions.",
  },
  {
    period: "Apr to Oct 2025",
    title: "Competition Coordinator, BurnCup 2025",
    org: "BINUS University",
    description:
      "Led 4 core members and 20 liaison officers to design and run about 16 competitions over 5 days at the annual campus sports and creative festival.",
  },
];

export const education: JourneyItem = {
  period: "2023 to now",
  title: "Computer Science, Software Engineering stream",
  org: "BINUS University",
  description: "Bachelor's degree, studied alongside building and shipping real products.",
};

export const skillGroups = [
  { title: "Frontend", skills: "Next.js, React 19, TypeScript, JavaScript, Tailwind CSS, Zustand" },
  { title: "Backend and real-time", skills: "Node.js, Express.js, Flask, PostgreSQL, Socket.IO, MinIO" },
  { title: "Mobile and tools", skills: "Flutter, Docker, GitHub Actions, Midtrans, Git, Figma, Vercel" },
  { title: "Machine learning", skills: "Python, TensorFlow, Keras, scikit-learn, OpenCV, Streamlit" },
];
