import type { Metadata } from "next";
import { bookstoreConfig } from "@/data/catalog";
import "./globals.css";

export const metadata: Metadata = {
  title: `${bookstoreConfig.name} — Small books. Big discoveries.`,
  description: bookstoreConfig.heroSubtitle,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="font-sans antialiased selection:bg-[#f45b5b]/20 selection:text-[#13223b]">
        {children}
      </body>
    </html>
  );
}
