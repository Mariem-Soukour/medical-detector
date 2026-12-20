"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Heart, LogOut, User, Bell } from "lucide-react";
import NotificationsDropdown from "@/components/NotificationsDropdown";

export default function AuthHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, [pathname]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/"; // Nraj3ouh lil home w y3awd ytsafer el state
  };

  if (!user) return null;

  const roleLower = user.role.toLowerCase();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo click yhez lil dashboard mta3 el role s7i7 */}
          <Link href={`/${roleLower}`} className="flex items-center gap-2 shrink-0">
            <Heart className="h-6 w-6 text-teal-500 fill-teal-500/10" />
            <span className="text-xl font-bold text-slate-900">
              Medical<span className="text-teal-500">AI</span>
            </span>
          </Link>

          {/* Right Icons section */}
          <div className="flex items-center gap-4">
            
            {/* 1. Icone de Notification */}
            <div className="relative">
              <NotificationsDropdown />
            </div>

            {/* 2. Icone Profile + Essem moula el compte (Click yhez lil profile) */}
            <button
              onClick={() => router.push(`/${roleLower}/profile`)}
              className="flex items-center gap-2 hover:bg-slate-50 border border-transparent hover:border-slate-100 px-3 py-1.5 rounded-xl transition cursor-pointer"
            >
              <div className="w-8 h-8 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center font-bold text-sm border border-teal-100">
                {user.firstName ? user.firstName[0].toUpperCase() : <User size={14} />}
              </div>
              <span className="hidden md:inline text-sm font-semibold text-slate-700">
                {user.firstName} {user.lastName}
              </span>
            </button>

            <div className="w-px h-6 bg-slate-200 hidden sm:block" />

            {/* 3. Icone de Déconnexion pour la déconnexion */}
            <button 
              onClick={handleLogout} 
              title="Déconnexion"
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition cursor-pointer"
            >
              <LogOut size={20} />
            </button>

          </div>
        </div>
      </div>
    </header>
  );
}