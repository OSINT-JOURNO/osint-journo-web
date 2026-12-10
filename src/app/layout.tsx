import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import GlitterCursor from "@/components/GlitterCursor";
import Motion from "@/components/Motion";

const siteUrl = "https://osintjourno.com";

export const metadata: Metadata = {
  // Basic SEO
  title: {
    default: "OSINT JOURNO | Open-source investigation and AI tools for journalism",
    template: "%s | OSINT JOURNO",
  },
  description:
    "OSINT JOURNO teaches open-source investigation, builds free AI-assisted tools for journalists (Gelert, OSINT Expo, OSINT Globe) and works with newsrooms worldwide on investigations, training and custom builds.",
  keywords: [
    "OSINT",
    "Open Source Intelligence",
    "Investigative Journalism",
    "Digital Forensics",
    "Geolocation",
    "SOCMINT",
    "Social Media Intelligence",
    "Satellite Imagery Analysis",
    "Due Diligence",
    "Corporate Investigation",
    "Fact Checking",
    "Verification",
    "Intelligence Analysis",
    "Cyber Investigation",
    "Data Analysis",
    "AI tools for journalists",
    "OSINT training",
    "Gelert",
    "OSINT Expo",
  ],
  authors: [{ name: "OSINT JOURNO Team", url: siteUrl }],
  creator: "OSINT JOURNO",
  publisher: "OSINT JOURNO",


  // Open Graph (Facebook, LinkedIn, etc.)
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "OSINT JOURNO",
    title: "OSINT JOURNO | Open-source investigation and AI tools for journalism",
    description:
      "We teach open-source investigation, build free AI-assisted tools for journalists, and work with newsrooms worldwide.",
    images: [
      {
        url: `${siteUrl}/og.jpg`,
        width: 1200,
        height: 630,
        alt: "OSINT JOURNO: open-source investigation, built for the age of AI",
      },
    ],
  },

  // Twitter Card
  twitter: {
    card: "summary_large_image",
    site: "@osint_journo",
    creator: "@osint_journo",
    title: "OSINT JOURNO | Open-source investigation and AI tools for journalism",
    description:
      "We teach open-source investigation, build free AI-assisted tools for journalists, and work with newsrooms worldwide.",
    images: [`${siteUrl}/og.jpg`],
  },

  // Robots and Indexing
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // Additional Meta
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: siteUrl,
  },
  category: "technology",
};

// JSON-LD Structured Data
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "OSINT JOURNO",
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  description:
    "OSINT JOURNO teaches open-source investigation, builds free AI-assisted tools for journalists, and works with newsrooms worldwide on investigations, training and custom builds.",
  foundingDate: "2024",
  sameAs: [
    "https://x.com/osint_journo",
    "https://www.linkedin.com/company/osint-journo",
    "https://github.com/OSINT-JOURNO/",
    "https://www.instagram.com/osint_journo/",
    "https://osintjourno.substack.com",
    "https://huggingface.co/OSINT-JOURNO",
  ],
  contactPoint: {
    "@type": "ContactPoint",
    email: "team@osintjourno.com",
    contactType: "pitches and partnerships",
  },
  offers: [
    { "@type": "Offer", name: "Custom dashboards and tools", description: "Verification dashboards, command-line tools and automations built for a newsroom's work." },
    { "@type": "Offer", name: "Guides, courses and training", description: "Custom field guides, courses and workshops in open-source investigation and AI verification." },
    { "@type": "Offer", name: "Graphics and animations", description: "Sourced evidence graphics and explainer animations." },
    { "@type": "Offer", name: "Commissioned investigations", description: "Open-source investigations and stories for partner outlets." },
  ],
};

// Google Analytics Measurement ID
const GA_MEASUREMENT_ID = "G-F5YPW0N3XP";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* Google Analytics */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        {/* Fonts to match original landing page */}
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@200;300;400;500;600&family=JetBrains+Mono:wght@200;300;400;500&display=swap"
          rel="stylesheet"
        />
        {/* JSON-LD Structured Data for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased" suppressHydrationWarning={true}>
        {children}
        <GlitterCursor />
        <Motion />
        {/* Iconify for span.iconify icons (OSINT landing page) */}
        <Script
          src="https://code.iconify.design/3/3.1.0/iconify.min.js"
          strategy="afterInteractive"
        />
        {/* Iconify web component for <iconify-icon> (verify-certificate page) */}
        <Script
          src="https://code.iconify.design/iconify-icon/1.0.7/iconify-icon.min.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
