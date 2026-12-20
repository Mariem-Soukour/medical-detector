"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Calendar, FileText, Pill, MessageCircle, User } from "lucide-react";

export default function PatientLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (!token || !storedUser) {
      router.push("/login");
      return;
    }
    const userData = JSON.parse(storedUser);
    if (userData.role !== "PATIENT") {
      router.push("/");
      return;
    }
    setIsLoading(false);
  }, []);

  if (isLoading) return null;

  const navItems = [
    { name: "Dashboard", href: "/patient", icon: LayoutDashboard },
    { name: "Profil", href: "/patient/profile", icon: User },
    { name: "Rendez-vous", href: "/patient/appointments", icon: Calendar },
    { name: "Dossier médical", href: "/patient/medical-record", icon: FileText },
    { name: "Traitements", href: "/patient/treatments", icon: Pill },
    { name: "Chat", href: "/patient/chat", icon: MessageCircle },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar - gardé intact */}
        <aside className="w-64 bg-gradient-to-b from-teal-600 to-blue-700 shadow-sm min-h-screen p-4 hidden lg:block">
          <div className="mb-8 px-4">
            <h2 className="text-white text-xl font-bold">MedicalAI</h2>
            <p className="text-white/70 text-sm">Espace Patient</p>
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-4 py-2 text-white/90 hover:bg-white/20 rounded-lg mb-1 transition"
              >
                <Icon size={20} />
                {item.name}
              </Link>
            );
          })}
        </aside>
        
        {/* Contenu principal */}
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}