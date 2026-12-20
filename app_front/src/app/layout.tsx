"use client"; // حولناه إلى Client Component لتتمكني من قراءة الـ Pathname وإخفاء الفوتر برمجياً

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import AppHeader from "@/components/AppHeader"; 
import Footer from "@/components/layout/Footer";
import ConditionalChatbot from "@/components/layout/ConditionalChatbot";
import { Toaster } from "react-hot-toast";
import { usePathname } from "next/navigation"; // 1. استيراد usePathname

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname(); // 2. قراءة المسار الحالي

  // 3. التحقق إذا كان المستخدم داخل فضاء الـ admin أو لوحات التحكم الخاصة
  const isAdminPage = pathname.startsWith("/admin");

  return (
    <html lang="fr">
      <body className={inter.className}>
        <AuthProvider>
          <div className="min-h-screen flex flex-col bg-white">
            <AppHeader /> 
            
            <main className="flex-1 w-full">{children}</main>
            
            {/* 4. لا ترسم الفوتر إذا كانت الصفحة تابعة للـ admin */}
            {!isAdminPage && <Footer />}
            
            <ConditionalChatbot />
            <Toaster position="top-right" />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}