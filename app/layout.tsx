import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cache Demo",
  description: "Next.js caching strategies demonstration",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
