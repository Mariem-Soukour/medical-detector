"use client";

import { useEffect, useState } from "react";
import { Key, Users, UserCheck, Award } from "lucide-react";
import toast from "react-hot-toast";

interface Stats {
  totalDoctors: number;
  totalSecretaries: number;
  totalPatients: number;
  totalCodes: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalDoctors: 0,
    totalSecretaries: 0,
    totalPatients: 0,
    totalCodes: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    Promise.all([
      fetch("http://localhost:3001/admin/doctors", { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()),
      fetch("http://localhost:3001/admin/secretaries", { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()),
      fetch("http://localhost:3001/admin/patients", { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()),
      fetch("http://localhost:3001/admin/codes", { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()),
    ])
      .then(([doctors, secretaries, patients, codes]) => {
        setStats({
          totalDoctors: doctors.length,
          totalSecretaries: secretaries.length,
          totalPatients: patients.length,
          totalCodes: codes.length,
        });
      })
      .catch(() => toast.error("Erreur de chargement"))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { title: "Médecins", value: stats.totalDoctors, icon: <Users className="w-6 h-6" />, color: "blue" },
    { title: "Secrétaires", value: stats.totalSecretaries, icon: <Users className="w-6 h-6" />, color: "green" },
    { title: "Patients", value: stats.totalPatients, icon: <UserCheck className="w-6 h-6" />, color: "purple" },
    { title: "Codes générés", value: stats.totalCodes, icon: <Key className="w-6 h-6" />, color: "orange" },
  ];

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-sm p-6 flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">{card.title}</p>
              <p className="text-3xl font-bold text-gray-800">{card.value}</p>
            </div>
            <div className={`p-3 rounded-full bg-${card.color}-100 text-${card.color}-600`}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-4">Bienvenue dans l’espace administration</h2>
        <p className="text-gray-600">Utilisez le menu latéral pour gérer les codes de vérification, consulter les utilisateurs et activer les patients.</p>
      </div>
    </div>
  );
}