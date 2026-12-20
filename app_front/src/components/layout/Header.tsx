"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();

  // ❌ routes eli ma fihomch header
  const hiddenRoutes = ["/dashboard", "/patient", "/doctor", "/secretary"];

  if (hiddenRoutes.some(route => pathname.startsWith(route))) {
    return null;
  }

  const navItems = [
    { name: "Accueil", href: "/" },
    { name: "À propos", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 bg-white shadow-md z-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">

        <Link href="/" className="text-2xl font-bold">
          <span className="text-blue-600">Medical</span>
          <span className="text-gray-800">AI</span>
        </Link>

        <nav className="hidden md:flex space-x-8">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`${
                pathname === item.href
                  ? "text-blue-600 font-semibold"
                  : "text-gray-600 hover:text-blue-600"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}