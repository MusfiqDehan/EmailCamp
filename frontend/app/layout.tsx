import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Atkinson_Hyperlegible_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const atkinsonSans = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const atkinsonMono = Atkinson_Hyperlegible_Mono({
  variable: "--font-atkinson-mono",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://emailcampaign.musfiqdehan.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "EmailCampaign — Email campaigns that reach the inbox",
    template: "%s | EmailCampaign",
  },
  description:
    "Email campaigns that reach the inbox. Manage contacts, write reusable templates, verify your own sending domain, and read clear delivery reports.",
  applicationName: "EmailCampaign",
  keywords: [
    "email marketing",
    "email outreach",
    "email campaign management",
    "custom sending domains",
    "DKIM SPF DMARC deliverability",
    "AWS SES email marketing",
    "multi-tenant email platform",
    "inbox placement",
    "email delivery reports",
  ],
  authors: [{ name: "EmailCampaign Inc." }],
  creator: "EmailCampaign Inc.",
  publisher: "EmailCampaign Inc.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/logo.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "EmailCampaign — Email campaigns that reach the inbox",
    description:
      "Email campaigns that reach the inbox. Manage contacts, verify custom sending domains, send through Amazon SES or SMTP, and read clear delivery reports.",
    url: siteUrl,
    siteName: "EmailCampaign",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/social-cover.png",
        width: 1200,
        height: 630,
        alt: "EmailCampaign — Email campaigns that reach the inbox",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EmailCampaign — Email campaigns that reach the inbox",
    description:
      "Email campaigns that reach the inbox. Manage contacts, verify custom sending domains, and read clear delivery reports.",
    images: ["/social-cover.png"],
    creator: "@emailcampaign",
  },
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
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBFAF7" },
    { media: "(prefers-color-scheme: dark)", color: "#11151D" },
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": `${siteUrl}/#software`,
      name: "EmailCampaign",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: siteUrl,
      description:
        "Email campaign management platform for small businesses and organisations with custom sending domains, automated DNS verification, and clear delivery reports.",
      offers: [
        {
          "@type": "Offer",
          name: "Starter",
          price: "0",
          priceCurrency: "USD",
          description: "Free forever tier with up to 500 contacts and SMTP sending",
        },
        {
          "@type": "Offer",
          name: "Pro",
          price: "39",
          priceCurrency: "USD",
          description: "AWS SES and custom SMTP support with writing assistance and up to 15,000 contacts",
        },
        {
          "@type": "Offer",
          name: "Growth",
          price: "99",
          priceCurrency: "USD",
          description: "Multi-domain DKIM/SPF management, dedicated warm-up, and 150,000+ monthly emails",
        },
      ],
      featureList: [
        "Reusable email templates and writing assistance",
        "Automated SPF, DKIM, and DMARC DNS verification",
        "Multi-provider dispatch with Amazon SES, SMTP, SendGrid, and Brevo",
        "Real-time deliverability and open/click tracking webhooks",
        "Multi-tenant organization workspaces with role-based access",
      ],
      screenshot: `${siteUrl}/social-cover.png`,
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "EmailCampaign",
      url: siteUrl,
      logo: `${siteUrl}/logo.svg`,
      sameAs: [],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "support@emailcampaign.io",
      },
    },
  ],
};

const textSizeInitScript = `try{var s=localStorage.getItem('ecmp-text-size');if(s&&s!=='normal')document.documentElement.dataset.textSize=s}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: textSizeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${atkinsonSans.variable} ${atkinsonMono.variable} antialiased min-h-screen bg-background text-foreground`}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
