"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function BackToDashboard() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push("/patient")}
      className="flex items-center text-gray-600 hover:text-blue-600 mb-6"
    >
      <ArrowLeft size={18} className="mr-1" />
      Retour au dashboard
    </button>
  );
}