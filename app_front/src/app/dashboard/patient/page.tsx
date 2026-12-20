"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Pill, FileText, Activity, Clock, User, Stethoscope, LogOut } from "lucide-react";

export default function PatientDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      router.push("/login");
      return;
    }

    const userData = JSON.parse(storedUser);
    if (userData.role !== "PATIENT") {
      router.push("/");
      return;
    }

    setUser(userData);
    fetchDashboard(token);
  }, []);

  const fetchDashboard = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/patients/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      setDashboardData(data);
    } catch (error) {
      console.error("Error fetching dashboard:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement de votre espace patient...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Stethoscope className="w-8 h-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-800">
              Medical<span className="text-blue-600">AI</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/patient/profile")}
              className="flex items-center gap-2 hover:bg-gray-100 px-3 py-2 rounded-lg transition"
            >
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-blue-600" />
              </div>
              <span className="text-gray-700 hidden md:inline">
                {user?.firstName} {user?.lastName}
              </span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-gray-500 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Bonjour, {user?.firstName} !</h1>
          <p className="text-gray-500">Voici votre tableau de bord médical</p>
        </div>

        {dashboardData ? (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-xl p-6 shadow-sm text-center">
                <Activity className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-800">{dashboardData.stats?.totalVisits || 0}</p>
                <p className="text-gray-500">Visites totales</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-sm text-center">
                <Pill className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-800">{dashboardData.stats?.activeTreatments || 0}</p>
                <p className="text-gray-500">Traitements actifs</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-sm text-center">
                <FileText className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-800">{dashboardData.stats?.recentAnalyses || 0}</p>
                <p className="text-gray-500">Analyses récentes</p>
              </div>
            </div>

            {/* Next Appointment */}
            {dashboardData.nextAppointment && (
              <div className="bg-white rounded-xl p-6 shadow-sm mb-8 border-l-4 border-l-blue-600">
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  Prochain rendez-vous
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p className="font-medium">{new Date(dashboardData.nextAppointment.date).toLocaleDateString()}</p>
                    <p className="text-sm text-gray-500">{new Date(dashboardData.nextAppointment.date).toLocaleTimeString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Médecin</p>
                    <p className="font-medium">{dashboardData.nextAppointment.doctor}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Motif</p>
                    <p className="font-medium">{dashboardData.nextAppointment.reason || "Consultation"}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Disease Progression */}
            {dashboardData.diseaseProgression && dashboardData.diseaseProgression.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-600" />
                  Évolution de la maladie
                </h2>
                <div className="space-y-4">
                  {dashboardData.diseaseProgression.map((prog: any, idx: number) => (
                    <div key={idx} className="border-b pb-3 last:border-0">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-500">{new Date(prog.date).toLocaleDateString()}</span>
                        <span className="text-sm font-medium text-blue-600">{prog.value}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${prog.value}%` }}></div>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">{prog.result}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-gray-500">Aucune donnée disponible</p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <button
            onClick={() => router.push("/patient/appointments")}
            className="bg-white p-4 rounded-xl shadow-sm text-center hover:shadow-md transition-all"
          >
            <Calendar className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <span className="text-sm text-gray-600">Mes rendez-vous</span>
          </button>
          <button
            onClick={() => router.push("/patient/medical-record")}
            className="bg-white p-4 rounded-xl shadow-sm text-center hover:shadow-md transition-all"
          >
            <FileText className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <span className="text-sm text-gray-600">Mes documents</span>
          </button>
          <button
            onClick={() => router.push("/patient/treatments")}
            className="bg-white p-4 rounded-xl shadow-sm text-center hover:shadow-md transition-all"
          >
            <Pill className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <span className="text-sm text-gray-600">Mes traitements</span>
          </button>
          <button
            onClick={() => router.push("/patient/profile")}
            className="bg-white p-4 rounded-xl shadow-sm text-center hover:shadow-md transition-all"
          >
            <Clock className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <span className="text-sm text-gray-600">Mon profil</span>
          </button>
        </div>
      </div>
    </div>
  );
}