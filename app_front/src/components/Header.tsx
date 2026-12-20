"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Menu, X, LogOut, User as UserIcon } from "lucide-react";

interface UserSession {
  firstName: string;
  lastName: string;
  role: "PATIENT" | "DOCTOR" | "SECRETARY" | "ADMIN";
  email: string;
}

export default function Header() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<UserSession | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    
    // ⚠️ تنظيف الكاش القديم عند التحميل الأول فقط
    // يمكنك حذف السطر التال مـ "localStorage.clear();" بعد تجربة الموقع مرة واحدة واشتغاله بشكل صحيح
    localStorage.clear(); 
    
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Erreur session", e);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setMobileMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  const menuItems = [
    { name: "Accueil", href: "/" },
    { name: "À propos", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Heart className="h-6 w-6 text-teal-500" />
            <span className="text-xl font-bold text-gray-900">
              Medical<span className="text-teal-500">AI</span>
            </span>
          </Link>

          {/* Navigation (Centre) */}
          <nav className="hidden md:flex items-center justify-center flex-1 gap-8">
            {menuItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-medium text-gray-700 hover:text-teal-500 transition"
              >
                {item.name}
              </Link>
            ))}
            
            {/* رابط فضاء المستخدم إذا كان مسجلاً */}
            {isMounted && user && (
              <Link
                href={`/${user.role.toLowerCase()}`}
                className="text-sm font-semibold text-teal-600 hover:text-teal-700 transition"
              >
                Espace {user.role === "DOCTOR" ? "Médecin" : user.role.toUpperCase()}
              </Link>
            )}
          </nav>

          {/* Actions Droite (Dynamique) */}
          <div className="hidden md:flex items-center gap-4 shrink-0">
            {isMounted && user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                  <UserIcon className="h-4 w-4 text-teal-500" />
                  <span>{user.role === "DOCTOR" ? "Dr. " : ""}{user.lastName}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700 transition"
                >
                  <LogOut className="h-4 w-4" />
                  Déconnexion
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => router.push("/login")}
                  className="text-sm font-medium text-gray-700 hover:text-teal-500 transition"
                >
                  Se connecter
                </button>
                <button
                  onClick={() => router.push("/register")}
                  className="rounded-full bg-teal-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-600 transition"
                >
                  S'inscrire
                </button>
              </>
            )}
          </div>

          {/* Burger Button (Mobile) */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t py-4 space-y-3">
            {menuItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="block text-sm font-medium text-gray-700"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            
            {isMounted && user ? (
              <div className="pt-2 border-t border-gray-100 space-y-3">
                <Link
                  href={`/${user.role.toLowerCase()}`}
                  className="block text-sm font-semibold text-teal-600"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Mon Espace ({user.role})
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-left text-sm font-medium text-red-600"
                >
                  <LogOut className="h-4 w-4" />
                  Déconnexion
                </button>
              </div>
            ) : (
              <div className="pt-2 border-t border-gray-100 space-y-3">
                <button
                  onClick={() => {
                    router.push("/login");
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left text-sm font-medium text-gray-700"
                >
                  Se connecter
                </button>
                <button
                  onClick={() => {
                    router.push("/register");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full rounded-full bg-teal-500 px-4 py-2 text-sm font-semibold text-white text-center"
                >
                  S'inscrire
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}