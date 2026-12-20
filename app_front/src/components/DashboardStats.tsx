"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Users,
  Stethoscope,
  Award,
  TrendingUp,
  CalendarDays,
  Clock,
  UserCircle,
  PieChart as PieChartIcon,
  ArrowUp,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export default function DashboardStats() {
  const [stats, setStats] = useState({
    consultations: 0,
    patients: 0,
    doctors: 0,
    satisfaction: 98,
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("week");

  // Données simulées (à connecter à votre API plus tard)
  const weeklyData = [
    { name: "Lun", consultations: 12, patients: 8 },
    { name: "Mar", consultations: 19, patients: 14 },
    { name: "Mer", consultations: 15, patients: 11 },
    { name: "Jeu", consultations: 22, patients: 18 },
    { name: "Ven", consultations: 28, patients: 22 },
    { name: "Sam", consultations: 18, patients: 15 },
    { name: "Dim", consultations: 6, patients: 4 },
  ];

  const monthlyData = [
    { name: "Jan", consultations: 85, patients: 62 },
    { name: "Fév", consultations: 92, patients: 70 },
    { name: "Mar", consultations: 110, patients: 85 },
    { name: "Avr", consultations: 125, patients: 95 },
    { name: "Mai", consultations: 140, patients: 108 },
    { name: "Juin", consultations: 155, patients: 120 },
  ];

  const statusData = [
    { name: "Confirmés", value: 68, color: "#10b981" },
    { name: "En attente", value: 22, color: "#f59e0b" },
    { name: "Annulés", value: 10, color: "#ef4444" },
  ];

  const recentActivities = [
    { id: 1, type: "appointment", patient: "Ahmed Ben Ali", doctor: "Dr. Sarah Martin", time: "Il y a 5 minutes", status: "confirmé" },
    { id: 2, type: "consultation", patient: "Sara Trabelsi", doctor: "Dr. Karim Said", time: "Il y a 1 heure", status: "terminé" },
    { id: 3, type: "prescription", patient: "Mohamed Frikha", doctor: "Dr. Leila Ben Slimene", time: "Il y a 3 heures", status: "envoyé" },
    { id: 4, type: "appointment", patient: "Nour Chafai", doctor: "Dr. Amira Ben Ali", time: "Il y a 5 heures", status: "confirmé" },
  ];

  useEffect(() => {
    fetch("http://localhost:3001/dashboard/public-stats")
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => {
        setStats({ consultations: 1247, patients: 856, doctors: 45, satisfaction: 98 });
        setLoading(false);
      });
  }, []);

  const chartData = timeRange === "week" ? weeklyData : monthlyData;

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 4 indicateurs clés */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Consultations"
          value={stats.consultations}
          subtitle="Ce mois-ci"
          icon={<Activity className="w-5 h-5" />}
          change="+15.3%"
          trend="up"
          color="blue"
        />
        <StatCard
          title="Patients actifs"
          value={stats.patients}
          subtitle="Dossiers actifs"
          icon={<Users className="w-5 h-5" />}
          change="+8.2%"
          trend="up"
          color="green"
        />
        <StatCard
          title="Médecins"
          value={stats.doctors}
          subtitle="Professionnels"
          icon={<Stethoscope className="w-5 h-5" />}
          change="+2"
          trend="up"
          color="purple"
        />
        <StatCard
          title="Satisfaction"
          value={`${stats.satisfaction}%`}
          subtitle="Taux de satisfaction"
          icon={<Award className="w-5 h-5" />}
          change="+5%"
          trend="up"
          color="orange"
        />
      </div>

      {/* Graphiques et agenda */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-800">Évolution des consultations</h3>
            <div className="flex gap-2">
              <button
                onClick={() => setTimeRange("week")}
                className={`px-3 py-1 text-sm rounded-lg transition ${
                  timeRange === "week"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Semaine
              </button>
              <button
                onClick={() => setTimeRange("month")}
                className={`px-3 py-1 text-sm rounded-lg transition ${
                  timeRange === "month"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Mois
              </button>
            </div>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorConsultations" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="consultations"
                  name="Consultations"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorConsultations)"
                />
                <Area
                  type="monotone"
                  dataKey="patients"
                  name="Patients"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorPatients)"
                />
                <Legend />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-blue-600" /> Statut des rendez-vous
          </h3>
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {statusData.map((item) => (
              <div key={item.name} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-gray-600">{item.name}</span>
                </div>
                <span className="font-medium text-gray-800">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" /> Dernière activité
          </h3>
          <div className="space-y-3">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                  <UserCircle className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">{activity.patient}</p>
                  <p className="text-xs text-gray-500">
                    {activity.doctor} • {activity.time}
                  </p>
                  <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 mt-1">
                    {activity.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-blue-600" /> Prochains rendez-vous
          </h3>
          <div className="space-y-3">
            {[
              { patient: "Nour Chafai", doctor: "Dr. Amira Ben Ali", time: "Aujourd'hui, 14h30" },
              { patient: "Mohamed Frikha", doctor: "Dr. Karim Said", time: "Aujourd'hui, 16h00" },
              { patient: "Sara Trabelsi", doctor: "Dr. Leila Ben Slimene", time: "Demain, 9h00" },
              { patient: "Ahmed Ben Ali", doctor: "Dr. Sarah Martin", time: "Demain, 11h15" },
            ].map((app, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-800">{app.patient}</p>
                  <p className="text-sm text-gray-500">{app.doctor}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-blue-600">{app.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon, change, trend, color }: any) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
    orange: "bg-orange-50 text-orange-600",
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 hover:shadow-md transition">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
          <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
        </div>
        <div className={`w-10 h-10 rounded-full ${colorClasses[color]} flex items-center justify-center`}>
          {icon}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1">
        {trend === "up" && <ArrowUp className="w-3 h-3 text-green-600" />}
        <span className={`text-xs font-medium ${trend === "up" ? "text-green-600" : "text-red-600"}`}>
          {change}
        </span>
        <span className="text-xs text-gray-400">vs mois dernier</span>
      </div>
    </div>
  );
}