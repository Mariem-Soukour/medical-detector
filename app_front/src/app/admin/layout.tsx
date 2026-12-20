"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Key, Users, UserCheck } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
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
    if (userData.role !== "ADMIN") {
      router.push("/");
      return;
    }
    setIsLoading(false);
  }, []);

  if (isLoading) return null;

  const navItems = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Gestion des codes", href: "/admin/codes", icon: Key },
    { name: "Médecins", href: "/admin/doctors", icon: Users },
    { name: "Secrétaires", href: "/admin/secretaries", icon: Users },
    { name: "Patients", href: "/admin/patients", icon: UserCheck },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <aside className="w-64 bg-gradient-to-b from-teal-600 to-blue-700 shadow-sm min-h-screen p-4 hidden lg:block">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-4 py-2 text-white/80 hover:bg-white/20 rounded-lg mb-1 transition"
              >
                <Icon size={20} />
                {item.name}
              </Link>
            );
          })}
        </aside>
        <main className="flex-1 p-6 lg:p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Espace Administration</h1>
          {children}
        </main>
      </div>
    </div>
  );
}