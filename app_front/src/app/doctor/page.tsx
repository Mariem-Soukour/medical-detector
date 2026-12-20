"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Users,
  Activity,
  TrendingUp,
  BarChart3,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import toast from "react-hot-toast";

interface DashboardData {
  todayAppointments: number;
  nextAppointment: { time: string; patientName: string } | null;
  appointments: any[];
  recentPatients: any[];
  totalPatients: number;
  weeklyAppointments: { name: string; total: number }[];
  monthlyTrend: { month: string; consultations: number }[];
  confirmationRate: number;
}

export default function DoctorDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (!token || !storedUser) {
      router.push("/login");
      return;
    }
    const userData = JSON.parse(storedUser);
    if (userData.role !== "DOCTOR") {
      router.push("/");
      return;
    }
    setUser(userData);
    fetchDashboard(token);
  }, []);

  const fetchDashboard = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/doctors/dashboard", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const errorText = await res.text();
        console.error("Dashboard API error:", res.status, errorText);
        throw new Error(`HTTP ${res.status}`);
      }
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error("Fetch error:", err);
      toast.error("Erreur de chargement du tableau de bord");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return <div className="text-center py-10 text-gray-500">Aucune donnée.</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Bonjour, Dr. {user?.firstName} {user?.lastName}
          </h1>
          <p className="text-gray-500 mt-1">Voici votre tableau de bord du jour</p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-3">
          <Link
            href="/doctor/appointments"
            className="bg-teal-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-600 transition"
          >
            Tous les rendez-vous
          </Link>
          <Link
            href="/doctor/patients"
            className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
          >
            Mes patients
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Rendez-vous aujourd'hui"
          value={data.todayAppointments}
          icon={<Calendar className="w-6 h-6" />}
          color="teal"
        />
        <StatCard
          title="Prochain patient"
          value={data.nextAppointment ? data.nextAppointment.patientName : "—"}
          icon={<Clock className="w-6 h-6" />}
          color="purple"
          subtitle={
            data.nextAppointment
              ? new Date(data.nextAppointment.time).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : undefined
          }
        />
        <StatCard
          title="Patients suivis"
          value={data.totalPatients || 0}
          icon={<Users className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="Taux de confirmation"
          value={`${data.confirmationRate}%`}
          icon={<TrendingUp className="w-6 h-6" />}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Courbe de tendance mensuelle (données réelles) */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-600" /> Évolution des consultations
          </h3>
          {data.monthlyTrend && data.monthlyTrend.length > 0 && data.monthlyTrend.some(m => m.consultations > 0) ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={data.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="consultations"
                  stroke="#14b8a6"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-10">Aucune donnée de consultations</p>
          )}
        </div>

        {/* Histogramme de la semaine (données réelles) */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-teal-600" /> Rendez-vous cette semaine
          </h3>
          {data.weeklyAppointments && data.weeklyAppointments.length > 0 && data.weeklyAppointments.some(w => w.total > 0) ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.weeklyAppointments}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip />
                <Bar dataKey="total" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-10">Aucun rendez-vous cette semaine</p>
          )}
        </div>
      </div>

      {/* Liste des rendez-vous du jour */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-teal-600" /> Patients programmés aujourd'hui
        </h3>
        {data.appointments.length === 0 ? (
          <p className="text-gray-500 italic">Aucun rendez-vous aujourd'hui.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-3">Patient</th>
                  <th className="p-3">Heure</th>
                  <th className="p-3">Motif</th>
                  <th className="p-3">Statut</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.appointments.map((apt: any) => (
                  <tr key={apt.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{apt.patientName}</td>
                    <td className="p-3">
                      {new Date(apt.time).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="p-3 text-gray-500">{apt.reason || "Consultation"}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          apt.status === "CONFIRMED"
                            ? "bg-green-100 text-green-800"
                            : apt.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {apt.status === "CONFIRMED"
                          ? "Confirmé"
                          : apt.status === "PENDING"
                          ? "En attente"
                          : "Annulé"}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => router.push(`/doctor/patients/${apt.patientId}`)}
                        className="text-teal-600 hover:text-teal-800 text-sm font-medium"
                      >
                        Dossier <ChevronRight size={14} className="inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color, subtitle }: any) {
  const colorClasses: any = {
    teal: "bg-teal-50 text-teal-600",
    purple: "bg-purple-50 text-purple-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 flex items-start justify-between hover:shadow-md transition-shadow">
      <div>
        <p className="text-gray-500 text-sm font-medium">{title}</p>
        <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
        {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
      </div>
      <div className={`p-3 rounded-full ${colorClasses[color]}`}>{icon}</div>
    </div>
  );
}