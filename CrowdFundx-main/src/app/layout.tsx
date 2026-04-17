import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CrowdFundx | Launch Your Next Big Idea",
  description: "Premium crowdfunding platform for forward-thinking creators.",
};

import { Toaster } from "react-hot-toast";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.className} min-h-screen bg-white text-gray-900 antialiased pt-16`}>
        <AuthProvider>
          <Toaster 
            position="bottom-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#121620',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '16px 24px',
                borderRadius: '24px',
                fontWeight: '600',
                fontSize: '14px',
                backdropFilter: 'blur(10px)',
              },
              success: {
                iconTheme: {
                  primary: '#00FFB2',
                  secondary: '#121620',
                },
              },
              error: {
                iconTheme: {
                  primary: '#FF4B4B',
                  secondary: '#121620',
                },
              },
            }}
          />
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
