"use client";

import { useRouter } from "next/navigation";

export default function QuickActions() {
  const router = useRouter();

  return (
    <div className="bg-white p-5 rounded-xl shadow space-y-2">
      <h2 className="font-bold">⚡ Actions rapides</h2>

      <button
        onClick={() => router.push("/doctor/add-visit")}
        className="w-full bg-blue-500 text-white p-2 rounded"
      >
        ➕ Ajouter visite
      </button>

      <button
        onClick={() => router.push("/doctor/patients")}
        className="w-full border p-2 rounded"
      >
        👥 Voir patients
      </button>
    </div>
  );
}