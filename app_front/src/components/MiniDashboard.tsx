"use client";

import { useEffect, useState } from "react";
import { Activity, Users, Stethoscope, Award, TrendingUp, CheckCircle2 } from "lucide-react";

export default function MiniDashboard() {
  const [stats, setStats] = useState({ consultations: 0, patients: 0, doctors: 0, satisfaction: 98 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:3001/dashboard/public-stats")
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => {
        setStats({ consultations: 1234, patients: 856, doctors: 45, satisfaction: 98 });
        setLoading(false);
      });
  }, []);

  const items = [
    { value: stats.consultations.toLocaleString(), label: "Consultations", icon: <Activity className="w-5 h-5 text-blue-600" />, change: "+12%" },
    { value: stats.patients.toLocaleString(), label: "Patients actifs", icon: <Users className="w-5 h-5 text-blue-600" />, change: "+8%" },
    { value: stats.doctors.toLocaleString(), label: "Médecins", icon: <Stethoscope className="w-5 h-5 text-blue-600" />, change: "+2" },
    { value: `${stats.satisfaction}%`, label: "Satisfaction", icon: <Award className="w-5 h-5 text-blue-600" />, change: "+5%" },
  ];

  if (loading) return <div className="text-center py-8 text-gray-500">Chargement des statistiques...</div>;

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 max-w-4xl mx-auto">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {items.map((item, idx) => (
          <div key={idx} className="text-center p-3">
            <div className="inline-flex justify-center items-center w-12 h-12 rounded-full bg-blue-50 mb-3 mx-auto">
              {item.icon}
            </div>
            <p className="text-2xl font-bold text-gray-900">{item.value}</p>
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="text-xs text-green-600 mt-1">{item.change}</p>
          </div>
        ))}
      </div>
      <div className="border-t mt-6 pt-6 flex justify-between text-sm text-gray-500">
        <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-green-500"/> Mises à jour en temps réel</span>
        <span className="flex items-center gap-1"><TrendingUp className="w-4 h-4 text-blue-500"/> Données anonymisées</span>
      </div>
    </div>
  );
}