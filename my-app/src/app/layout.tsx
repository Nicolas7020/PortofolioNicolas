import type { Metadata, Viewport } from "next";
import { Host_Grotesk } from "next/font/google";
import "./globals.css";

const hostGrotesk = Host_Grotesk({
  variable: "--font-host",
  subsets: ["latin"],
  weight: "variable",
});

const title = "Nicolas Maulana | Software Engineer";
const description =
  "Nicolas Maulana is a software engineer at MidHub and CTO of SiapTPB, building web and mobile products with Next.js and Flutter.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.nicolasmaulanass.com"),
  title,
  description,
  authors: [{ name: "Nicolas Maulana SS" }],
  creator: "Nicolas Maulana SS",
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", type: "website", locale: "en_US", images: ["/og.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={hostGrotesk.variable}>{children}</body>
    </html>
  );
}
