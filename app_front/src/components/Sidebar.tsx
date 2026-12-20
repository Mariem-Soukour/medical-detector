"use client";

import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Calendar,
  FileText,
  User,
  MessageCircle,
  LogOut,
} from "lucide-react";

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const menu = [
    { name: "Dashboard", path: "/patient", icon: LayoutDashboard },
    { name: "Rendez-vous", path: "/patient/appointments", icon: Calendar },
    { name: "Traitements", path: "/patient/treatments", icon: FileText },
    { name: "Dossier médical", path: "/patient/medical-record", icon: FileText },
    { name: "Profil", path: "/patient/profile", icon: User },
    { name: "Chat", path: "/patient/chat", icon: MessageCircle },
  ];

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <div className="w-64 bg-white shadow-md p-4 flex flex-col justify-between">
      <div>
        <h2 className="text-xl font-bold mb-6 text-blue-600">
          Patient Panel
        </h2>

        <div className="space-y-2">
          {menu.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => router.push(item.path)}
                className={`flex items-center w-full p-3 rounded-lg transition ${
                  active
                    ? "bg-blue-100 text-blue-600"
                    : "hover:bg-gray-100"
                }`}
              >
                <Icon className="mr-2" size={18} />
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 🔥 Logout */}
      <button
        onClick={logout}
        className="flex items-center p-3 rounded-lg text-red-600 hover:bg-red-100"
      >
        <LogOut className="mr-2" size={18} />
        Déconnexion
      </button>
    </div>
  );
}