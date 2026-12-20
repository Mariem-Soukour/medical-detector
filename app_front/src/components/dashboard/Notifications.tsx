"use client";

import { useNotifications } from "@/hooks/useNotifications";

export default function Notifications() {
  const notifications = useNotifications();

  return (
    <div className="bg-white p-5 rounded-xl shadow">
      <h2 className="font-bold mb-3">🔔 Notifications</h2>

      {notifications.map((n, i) => (
        <div key={i} className="border-b py-2 text-sm">
          {n.message}
        </div>
      ))}
    </div>
  );
}