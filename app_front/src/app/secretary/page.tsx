"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Users,
  Clock,
  Calendar,
  UserPlus,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  UserCheck,
} from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import toast from "react-hot-toast";

interface DashboardStats {
  totalAppointmentsToday: number;
  totalPatients: number;
  unassignedPatients: number;
  todayAppointments: any[];
  upcomingAppointments: any[];
  recentPatients: any[];
  appointmentStatusData: {
    name: string;
    value: number;
    color: string;
  }[];
}

export default function SecretaryDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({
    totalAppointmentsToday: 0,
    totalPatients: 0,
    unassignedPatients: 0,
    todayAppointments: [],
    upcomingAppointments: [],
    recentPatients: [],
    appointmentStatusData: [
      { name: "CONFIRMED", value: 0, color: "#10b981" },
      { name: "PENDING", value: 0, color: "#f59e0b" },
      { name: "CANCELLED", value: 0, color: "#ef4444" },
      { name: "COMPLETED", value: 0, color: "#3b82f6" },
    ],
  });
  const [loading, setLoading] = useState(true);
  const [doctorName, setDoctorName] = useState("");
  const [showUnassignedModal, setShowUnassignedModal] = useState(false);
  const [unassignedPatients, setUnassignedPatients] = useState<any[]>([]);
  const [activating, setActivating] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchDashboard(token);
    fetchUnassignedPatients(token);
  }, []);

  const fetchDashboard = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/secretaries/dashboard", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      
      const allStatuses = ["CONFIRMED", "PENDING", "CANCELLED", "COMPLETED"];
      const existingStatuses = data.appointmentStatusData || [];
      
      const completeStatusData = allStatuses.map(status => {
        const existing = existingStatuses.find((s: any) => s.name === status);
        return {
          name: status,
          value: existing ? existing.value : 0,
          color: status === "CONFIRMED" ? "#10b981" :
                 status === "PENDING" ? "#f59e0b" :
                 status === "CANCELLED" ? "#ef4444" : "#3b82f6",
        };
      });
      
      setStats({
        totalAppointmentsToday: data.stats?.totalAppointmentsToday || 0,
        totalPatients: data.stats?.totalPatients || 0,
        unassignedPatients: data.stats?.unassignedPatients || 0,
        todayAppointments: data.todayAppointments || [],
        upcomingAppointments: data.upcomingAppointments || [],
        recentPatients: data.recentPatients || [],
        appointmentStatusData: completeStatusData,
      });
      
      if (data.todayAppointments && data.todayAppointments.length > 0 && data.todayAppointments[0].doctorName) {
        setDoctorName(data.todayAppointments[0].doctorName);
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur de chargement du tableau de bord");
    } finally {
      setLoading(false);
    }
  };

  const fetchUnassignedPatients = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/secretaries/patients/unassigned", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUnassignedPatients(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const activatePatient = async (patientId: string) => {
    setActivating(patientId);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/secretaries/patients/${patientId}/assign`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error();
      toast.success("Patient activé avec succès");
      fetchUnassignedPatients(token!);
      fetchDashboard(token!);
      setShowUnassignedModal(false);
    } catch (err) {
      toast.error("Erreur lors de l'activation");
    } finally {
      setActivating(null);
    }
  };

  const totalAppointments = stats.appointmentStatusData.reduce((sum, item) => sum + item.value, 0);

  const statusLabels: { [key: string]: string } = {
    "CONFIRMED": "Confirmés",
    "PENDING": "En attente",
    "CANCELLED": "Annulés",
    "COMPLETED": "Terminés",
  };

  const chartData = stats.appointmentStatusData
    .filter(item => item.value > 0)
    .map(item => ({
      name: statusLabels[item.name] || item.name,
      value: item.value,
      color: item.color,
      originalName: item.name,
    }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = totalAppointments > 0 ? ((data.value / totalAppointments) * 100).toFixed(1) : 0;
      return (
        <div className="bg-white p-3 shadow-lg rounded-lg border border-gray-200">
          <p className="font-semibold text-gray-800">{data.name}</p>
          <p className="text-sm text-gray-600">{data.value} rendez-vous</p>
          <p className="text-sm font-bold text-gray-800">{percentage}%</p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Tableau de bord</h1>
              {doctorName && <p className="text-sm text-gray-500 mt-1">Dr. {doctorName}</p>}
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">
                {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div 
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition cursor-pointer"
            onClick={() => router.push("/secretary/appointments")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Rendez-vous aujourd'hui</p>
                <p className="text-3xl font-bold text-blue-600">{stats.totalAppointmentsToday}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div 
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition cursor-pointer"
            onClick={() => router.push("/secretary/patients")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Patients actifs</p>
                <p className="text-3xl font-bold text-green-600">{stats.totalPatients}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          
          <div 
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition cursor-pointer"
            onClick={() => setShowUnassignedModal(true)}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">En attente d'activation</p>
                <p className="text-3xl font-bold text-orange-600">{stats.unassignedPatients}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <UserPlus className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total rendez-vous</p>
                <p className="text-3xl font-bold text-purple-600">{totalAppointments}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">Statistiques des rendez-vous</h2>
                <p className="text-sm text-gray-500">Répartition par statut</p>
              </div>
            </div>
            
            {totalAppointments === 0 ? (
              <div className="h-80 flex items-center justify-center">
                <p className="text-gray-400">Aucun rendez-vous pour le moment</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={3}
                      dataKey="value"
                      labelLine={false}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                
                <div className="grid grid-cols-2 gap-4 w-full mt-6 pt-4 border-t border-gray-100">
                  {chartData.map((item) => {
                    const percentage = totalAppointments > 0 ? ((item.value / totalAppointments) * 100).toFixed(1) : 0;
                    return (
                      <div key={item.originalName} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-sm text-gray-600">{item.name}</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-sm font-semibold text-gray-800">{item.value}</span>
                          <span className="text-sm text-gray-400">({percentage}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">Prochains rendez-vous</h2>
                  <p className="text-sm text-gray-500">À venir</p>
                </div>
                <Clock className="w-5 h-5 text-gray-400" />
              </div>
            </div>
            <div className="p-6">
              {stats.upcomingAppointments.length === 0 ? (
                <div className="text-center py-12">
                  <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-400">Aucun rendez-vous à venir</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {stats.upcomingAppointments.slice(0, 6).map((apt: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                      <div>
                        <p className="font-medium text-gray-800">{apt.patientName}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {new Date(apt.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-blue-600">
                          {new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">Rendez-vous du jour</h2>
                <p className="text-sm text-gray-500">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
              <CalendarDays className="w-5 h-5 text-gray-400" />
            </div>
          </div>
          <div className="p-6">
            {stats.todayAppointments.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400">Aucun rendez-vous programmé pour aujourd'hui</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {stats.todayAppointments.map((apt: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-800">{apt.patientName}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{apt.reason || "Consultation"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-blue-600">
                        {new Date(apt.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        apt.status === "CONFIRMED" ? "bg-green-100 text-green-700" :
                        apt.status === "PENDING" ? "bg-yellow-100 text-yellow-700" :
                        apt.status === "CANCELLED" ? "bg-red-100 text-red-700" :
                        "bg-blue-100 text-blue-700"
                      }`}>
                        {apt.status === "CONFIRMED" ? "Confirmé" : 
                         apt.status === "PENDING" ? "En attente" : 
                         apt.status === "CANCELLED" ? "Annulé" : "Terminé"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Modal des patients en attente d'activation */}
      {showUnassignedModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Patients en attente d'activation</h2>
                <p className="text-sm text-gray-500">Ces patients ont pris leur premier rendez-vous et doivent être activés</p>
              </div>
              <button onClick={() => setShowUnassignedModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle size={24} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {unassignedPatients.length === 0 ? (
                <div className="text-center py-8">
                  <UserCheck className="w-12 h-12 text-green-500 mx-auto mb-3" />
                  <p className="text-gray-500">Aucun patient en attente d'activation</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {unassignedPatients.map((patient: any) => (
                    <div key={patient.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-800">
                          {patient.user?.profile?.firstName} {patient.user?.profile?.lastName}
                        </p>
                        <p className="text-sm text-gray-500">{patient.user?.email}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          Inscrit le {new Date(patient.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        onClick={() => activatePatient(patient.id)}
                        disabled={activating === patient.id}
                        className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                      >
                        <CheckCircle size={16} />
                        {activating === patient.id ? "Activation..." : "Activer"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}