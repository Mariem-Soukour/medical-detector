"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Pill, FileText, Activity, Clock, Stethoscope, ArrowRight, CheckCircle, Users } from "lucide-react";
import toast from "react-hot-toast";

interface DashboardStats {
  totalVisits: number;
  activeTreatments: number;
  recentAnalyses: number;
  upcomingAppointments: number;
  lastAppointments: {
    id: string;
    date: string;
    doctorName: string;
    status: string;
  }[];
  activeTreatmentsList: {
    id: string;
    medication: string;
    dosage: string;
  }[];
}

interface Doctor {
  id: string;
  name: string;
  specialty?: string;
}

export default function PatientDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [roleInfo, setRoleInfo] = useState<any>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalVisits: 0,
    activeTreatments: 0,
    recentAnalyses: 0,
    upcomingAppointments: 0,
    lastAppointments: [],
    activeTreatmentsList: [],
  });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async (token: string) => {
    try {
      const profileRes = await fetch("http://localhost:3001/users/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setRoleInfo(profileData.roleInfo);
        // ✅ Récupérer la liste des médecins
        if (profileData.roleInfo?.doctors) {
          setDoctors(profileData.roleInfo.doctors);
        } else if (profileData.roleInfo?.doctorName) {
          // Fallback: un seul médecin
          setDoctors([{
            id: profileData.roleInfo.doctorId,
            name: profileData.roleInfo.doctorName,
            specialty: profileData.roleInfo.specialty
          }]);
        }
      }

      const statsRes = await fetch("http://localhost:3001/patients/dashboard", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!statsRes.ok) {
        console.error("Dashboard API error:", statsRes.status);
        toast.error("Impossible de charger les statistiques");
        return;
      }
      const statsData = await statsRes.json();

      const appointmentsRes = await fetch("http://localhost:3001/patients/appointments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      let upcoming = 0;
      let lastAppointments: any[] = [];
      
      if (appointmentsRes.ok) {
        const appointments = await appointmentsRes.json();
        const now = new Date();
        
        upcoming = appointments.filter(
          (apt: any) => new Date(apt.date) >= now && apt.status !== "CANCELLED"
        ).length;
        
        lastAppointments = appointments
          .filter((apt: any) => apt.status === "CONFIRMED" || apt.status === "COMPLETED")
          .slice(0, 3)
          .map((apt: any) => ({
            id: apt.id,
            date: apt.date,
            doctorName: `Dr. ${apt.doctor.user.profile.firstName} ${apt.doctor.user.profile.lastName}`,
            status: apt.status === "COMPLETED" ? "Terminé" : "Confirmé",
          }));
      }

      const treatmentsRes = await fetch("http://localhost:3001/patients/treatments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      let activeTreatmentsList: any[] = [];
      if (treatmentsRes.ok) {
        const treatments = await treatmentsRes.json();
        const now = new Date();
        activeTreatmentsList = treatments
          .filter((t: any) => new Date(t.endDate) > now || !t.endDate)
          .slice(0, 3)
          .map((t: any) => ({
            id: t.id,
            medication: t.medication,
            dosage: t.dosage,
          }));
      }

      setStats({
        totalVisits: statsData.totalVisits || 0,
        activeTreatments: statsData.activeTreatments || activeTreatmentsList.length,
        recentAnalyses: statsData.recentAnalyses || 0,
        upcomingAppointments: upcoming,
        lastAppointments,
        activeTreatmentsList,
      });
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error("Erreur de chargement des données");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (!token || !storedUser) {
      router.push("/login");
      return;
    }
    try {
      const userData = JSON.parse(storedUser);
      if (userData.role !== "PATIENT") {
        router.push("/");
        return;
      }
      setUser(userData);
      fetchDashboardData(token);
    } catch (err) {
      console.error(err);
      router.push("/login");
    }
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Chargement de votre tableau de bord...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: "Visites totales", value: stats.totalVisits, icon: Activity, color: "blue", link: "/patient/visits" },
    { label: "Traitements actifs", value: stats.activeTreatments, icon: Pill, color: "green", link: "/patient/treatments" },
    { label: "Analyses récentes", value: stats.recentAnalyses, icon: FileText, color: "purple", link: "/patient/medical-record" },
    {
      label: "Rendez-vous à venir",
      value: stats.upcomingAppointments,
      icon: Calendar,
      color: "orange",
      link: "/patient/appointments",
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Terminé</span>;
      case "CANCELLED":
        return <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Annulé</span>;
      case "CONFIRMED":
        return <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Confirmé</span>;
      default:
        return <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">En attente</span>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Bonjour, {user?.firstName} {user?.lastName} !</h1>
        <p className="text-gray-500 mt-1">
          Voici votre tableau de bord médical – toutes vos données en un coup d'œil.
        </p>
      </div>

      {/* ✅ Affichage de tous les médecins */}
      {doctors.length > 0 && (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6 rounded-lg">
          <div className="flex items-start gap-2">
            <Users className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-sm text-blue-700 font-semibold mb-1">Vos médecins :</p>
              <div className="flex flex-wrap gap-2">
                {doctors.map((doctor) => (
                  <span key={doctor.id} className="inline-flex items-center gap-1 px-2 py-1 bg-white rounded-full text-sm text-blue-700 shadow-sm">
                    <Stethoscope size={14} />
                    {doctor.name}
                    {doctor.specialty && (
                      <span className="text-xs text-gray-500">({doctor.specialty})</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fallback: ancien affichage si pas de liste */}
      {roleInfo && !roleInfo.doctorId && doctors.length === 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-lg">
          <p className="text-sm text-yellow-700">
            Votre dossier est en cours d'affectation à un médecin. Vous serez notifié dès qu'un
            médecin vous sera assigné.
          </p>
        </div>
      )}

      {roleInfo?.doctorName && doctors.length === 0 && (
        <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-6 rounded-lg">
          <p className="text-sm text-green-700">
            Votre médecin traitant est le <strong>Dr. {roleInfo.doctorName}</strong>
          </p>
        </div>
      )}

      {/* Cartes statistiques cliquables */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          const colorClass =
            card.color === "blue"
              ? "text-blue-600 bg-blue-100"
              : card.color === "green"
              ? "text-green-600 bg-green-100"
              : card.color === "purple"
              ? "text-purple-600 bg-purple-100"
              : "text-orange-600 bg-orange-100";
          return (
            <div
              key={idx}
              onClick={() => router.push(card.link)}
              className="bg-white rounded-xl shadow-sm p-6 flex items-center justify-between hover:shadow-md transition cursor-pointer"
            >
              <div>
                <p className="text-gray-500 text-sm">{card.label}</p>
                <p className="text-3xl font-bold text-gray-800">{card.value}</p>
              </div>
              <div className={`p-3 rounded-full ${colorClass}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Section deux colonnes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        
        {/* Historique des visites */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-600" />
              Historique des visites
            </h2>
            <button
              onClick={() => router.push("/patient/appointments")}
              className="text-sm text-teal-600 hover:text-teal-700 flex items-center gap-1"
            >
              Voir tout <ArrowRight size={14} />
            </button>
          </div>
          
          {stats.lastAppointments.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Aucune visite enregistrée</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.lastAppointments.map((apt) => (
                <div key={apt.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800">{apt.doctorName}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(apt.date).toLocaleDateString()} à {new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  {getStatusBadge(apt.status)}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Traitements en cours */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Pill className="w-5 h-5 text-teal-600" />
              Traitements en cours
            </h2>
            <button
              onClick={() => router.push("/patient/treatments")}
              className="text-sm text-teal-600 hover:text-teal-700 flex items-center gap-1"
            >
              Voir tout <ArrowRight size={14} />
            </button>
          </div>
          
          {stats.activeTreatmentsList.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Pill className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Aucun traitement actif</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.activeTreatmentsList.map((treatment) => (
                <div key={treatment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800">{treatment.medication}</p>
                    <p className="text-sm text-gray-500">Dosage: {treatment.dosage}</p>
                  </div>
                  <CheckCircle size={18} className="text-green-500" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Boutons de navigation rapide */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          onClick={() => router.push("/patient/appointments")}
          className="bg-white p-4 rounded-xl shadow-sm text-center hover:shadow-md transition hover:border-teal-200 border border-transparent"
        >
          <Calendar className="w-6 h-6 text-teal-600 mx-auto mb-2" />
          <span className="text-sm text-gray-600">Mes rendez-vous</span>
        </button>
        <button
          onClick={() => router.push("/patient/medical-record")}
          className="bg-white p-4 rounded-xl shadow-sm text-center hover:shadow-md transition hover:border-teal-200 border border-transparent"
        >
          <FileText className="w-6 h-6 text-teal-600 mx-auto mb-2" />
          <span className="text-sm text-gray-600">Dossier médical</span>
        </button>
        <button
          onClick={() => router.push("/patient/treatments")}
          className="bg-white p-4 rounded-xl shadow-sm text-center hover:shadow-md transition hover:border-teal-200 border border-transparent"
        >
          <Pill className="w-6 h-6 text-teal-600 mx-auto mb-2" />
          <span className="text-sm text-gray-600">Mes traitements</span>
        </button>
        <button
          onClick={() => router.push("/patient/profile")}
          className="bg-white p-4 rounded-xl shadow-sm text-center hover:shadow-md transition hover:border-teal-200 border border-transparent"
        >
          <Stethoscope className="w-6 h-6 text-teal-600 mx-auto mb-2" />
          <span className="text-sm text-gray-600">Mon profil</span>
        </button>
      </div>
    </div>
  );
}