"use client";

import { useRouter } from "next/navigation";

export default function DashboardHeader() {
  const router = useRouter();

  return (
    <div className="flex justify-between items-center p-4 bg-white shadow">

      <h1 className="text-xl font-bold">Dashboard</h1>

      <div className="flex items-center gap-4">

        {/* PROFILE ICON */}
        <button
          onClick={() => router.push("/profile")}
          className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center"
        >
          P
        </button>

        {/* LOGOUT */}
        <button
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("chatHistory");
            router.push("/");
          }}
          className="bg-red-500 text-white px-3 py-1 rounded"
        >
          Logout
        </button>

      </div>
    </div>
  );
}