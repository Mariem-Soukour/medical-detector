"use client";

import { useEffect, useState } from "react";
import { Activity, Users, Stethoscope, Award, TrendingUp, ArrowUp, PieChart as PieChartIcon } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

export default function DashboardStatsPublic() {
  const [stats, setStats] = useState({ consultations: 0, patients: 0, doctors: 0, satisfaction: 98 });
  const [trendData, setTrendData] = useState<{ name: string; consultations: number }[]>([]);
  const [statusData, setStatusData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("http://localhost:3001/dashboard/public-stats").then(res => res.json()),
      fetch("http://localhost:3001/dashboard/public-trend").then(res => res.json()),
      fetch("http://localhost:3001/dashboard/public-status").then(res => res.json()),
    ]).then(([statsData, trend, status]) => {
      setStats(statsData);
      setTrendData(trend);
      setStatusData(status);
      setLoading(false);
    }).catch(() => {
      setStats({ consultations: 1247, patients: 856, doctors: 45, satisfaction: 98 });
      setTrendData([
        { name: "Lun", consultations: 28 }, { name: "Mar", consultations: 32 }, { name: "Mer", consultations: 35 },
        { name: "Jeu", consultations: 38 }, { name: "Ven", consultations: 42 }, { name: "Sam", consultations: 25 }, { name: "Dim", consultations: 15 }
      ]);
      setStatusData([
        { name: "Confirmés", value: 68, color: "#10b981" },
        { name: "En attente", value: 22, color: "#f59e0b" },
        { name: "Annulés", value: 10, color: "#ef4444" },
      ]);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="flex justify-center py-12"><div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      {/* 4 cartes statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Consultations" value={stats.consultations} subtitle="Ce mois-ci" icon={<Activity className="w-5 h-5" />} change="+15%" trend="up" color="blue" />
        <StatCard title="Patients actifs" value={stats.patients} subtitle="Dossiers actifs" icon={<Users className="w-5 h-5" />} change="+8%" trend="up" color="green" />
        <StatCard title="Médecins" value={stats.doctors} subtitle="Professionnels" icon={<Stethoscope className="w-5 h-5" />} change="+2" trend="up" color="purple" />
        <StatCard title="Satisfaction" value={`${stats.satisfaction}%`} subtitle="Taux global" icon={<Award className="w-5 h-5" />} change="+5%" trend="up" color="orange" />
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-5 border">
          <h3 className="font-semibold text-gray-800 mb-4">📈 Évolution des consultations (7 derniers jours)</h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs><linearGradient id="colorConsult" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip />
                <Area type="monotone" dataKey="consultations" name="Consultations" stroke="#3b82f6" strokeWidth={2} fill="url(#colorConsult)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5 border">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><PieChartIcon className="w-5 h-5 text-blue-600" /> Statut des rendez-vous</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {statusData.map((entry, idx) => <Cell key={`cell-${idx}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Indicateurs complémentaires anonymes */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 text-center border">
          <p className="text-2xl font-bold text-blue-600">+23%</p>
          <p className="text-sm text-gray-500">Consultations cette semaine</p>
        </div>
        <div className="bg-white rounded-xl p-4 text-center border">
          <p className="text-2xl font-bold text-green-600">94%</p>
          <p className="text-sm text-gray-500">Taux de complétion RDV</p>
        </div>
        <div className="bg-white rounded-xl p-4 text-center border">
          <p className="text-2xl font-bold text-orange-600">12 min</p>
          <p className="text-sm text-gray-500">Temps d'attente moyen</p>
        </div>
        <div className="bg-white rounded-xl p-4 text-center border">
          <p className="text-2xl font-bold text-purple-600">98.5%</p>
          <p className="text-sm text-gray-500">Satisfaction globale</p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon, change, trend, color }: any) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600", green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600", orange: "bg-orange-50 text-orange-600",
  };
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 border hover:shadow-md transition">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
          <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
        </div>
        <div className={`w-10 h-10 rounded-full ${colorClasses[color]} flex items-center justify-center`}>{icon}</div>
      </div>
      <div className="mt-3 flex items-center gap-1"><ArrowUp className="w-3 h-3 text-green-600"/><span className="text-xs font-medium text-green-600">{change}</span><span className="text-xs text-gray-400">vs mois dernier</span></div>
    </div>
  );
}