"use client";

import { usePathname } from "next/navigation";
import Chatbot from "./Chatbot"; // le composant existant

export default function ConditionalChatbot() {
  const pathname = usePathname();

  // Afficher le chatbot uniquement sur l’accueil ou dans l’espace patient
  const isVisible = pathname === "/" || pathname.startsWith("/patient");

  if (!isVisible) return null;
  return <Chatbot />;
}