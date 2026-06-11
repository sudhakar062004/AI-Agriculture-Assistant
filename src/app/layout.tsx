import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "AgroAI — Agricultural & Environment Intelligence Platform",
  description:
    "AI-powered platform for crop disease detection, pest identification, soil health analysis, smart irrigation, weather intelligence, environmental monitoring, and waste segregation. Built for farmers, rural communities, and sustainability organizations.",
  keywords:
    "AI agriculture, crop disease detection, pest identification, soil health, smart irrigation, environmental monitoring, waste segregation, farming AI",
  authors: [{ name: "AgroAI Team" }],
  openGraph: {
    title: "AgroAI — Agricultural & Environment Intelligence Platform",
    description:
      "AI-powered platform helping farmers and rural communities make better agricultural and environmental decisions.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0a0f14",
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
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Outfit:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#131e2b",
              color: "#f0fdf4",
              border: "1px solid rgba(16, 185, 129, 0.2)",
              borderRadius: "12px",
              fontFamily: "Inter, sans-serif",
            },
            success: {
              iconTheme: { primary: "#10b981", secondary: "#0a0f14" },
            },
            error: {
              iconTheme: { primary: "#f43f5e", secondary: "#0a0f14" },
            },
          }}
        />
      </body>
    </html>
  );
}
