"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import AuthHeader from "@/components/AuthHeader";
import { useEffect, useState } from "react";

export default function ConditionalHeader() {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    setIsAuthenticated(!!(token && user));
    setIsLoading(false);
  }, []);

  if (isLoading) return null;

  // Pages où on veut afficher AuthHeader (espaces authentifiés)
  const protectedRoutes = ["/doctor", "/patient", "/secretary", "/dashboard"];
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  // Afficher AuthHeader si authentifié ET sur une page protégée
  // Sinon afficher Header (pour login, register, accueil, etc)
  return isAuthenticated && isProtectedRoute ? <AuthHeader /> : <Header />;
}
