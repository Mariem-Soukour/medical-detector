"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import AuthHeader from "@/components/AuthHeader";

export default function AppHeader() {
  const [user, setUser] = useState<any>(null);
  const pathname = usePathname();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        setUser(null);
      }
    } else {
      setUser(null);
    }
  }, [pathname]);

  const isAuthPage = pathname === "/login" || pathname === "/register" || pathname === "/forgot-password";

  if (user && !isAuthPage) {
    return <AuthHeader />;
  }

  return <Header />;
}