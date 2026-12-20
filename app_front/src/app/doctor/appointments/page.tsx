"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, CheckCircle, XCircle } from "lucide-react";
import toast from "react-hot-toast";

interface Appointment {
  id: string;
  date: string;
  reason?: string;
  status: string;
  patient: {
    id: string;
    user: { profile: { firstName: string; lastName: string } };
  };
}

export default function DoctorAppointments() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchAppointments(token);
  }, []);

  const fetchAppointments = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/appointments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setAppointments(data);
    } catch (err) {
      toast.error("Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Confirmer un rendez-vous
  const confirmAppointment = async (id: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/appointments/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "CONFIRMED" }),
      });
      if (!res.ok) throw new Error();
      toast.success("Rendez-vous confirmé");
      fetchAppointments(token!);
    } catch (err) {
      toast.error("Erreur lors de la confirmation");
    }
  };

  // ✅ Annuler un rendez-vous
  const cancelAppointment = async (id: string, patientName: string) => {
    if (!confirm(`Annuler le rendez-vous avec ${patientName} ?`)) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/appointments/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      if (!res.ok) throw new Error();
      toast.success("Rendez-vous annulé");
      fetchAppointments(token!);
    } catch (err) {
      toast.error("Erreur lors de l'annulation");
    }
  };

  // ❌ PAS DE DELETE - Le médecin ne peut pas supprimer

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-800 flex items-center gap-1"><CheckCircle size={12} /> Confirmé</span>;
      case "PENDING":
        return <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-800 flex items-center gap-1"><Clock size={12} /> En attente</span>;
      case "CANCELLED":
        return <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-800 flex items-center gap-1"><XCircle size={12} /> Annulé</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Mes rendez-vous</h1>
      
      {/* Statistiques */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
          <p className="text-2xl font-bold text-yellow-700">{appointments.filter(a => a.status === "PENDING").length}</p>
          <p className="text-sm text-yellow-600">En attente</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <p className="text-2xl font-bold text-green-700">{appointments.filter(a => a.status === "CONFIRMED").length}</p>
          <p className="text-sm text-green-600">Confirmés</p>
        </div>
        <div className="bg-red-50 rounded-xl p-4 border border-red-200">
          <p className="text-2xl font-bold text-red-700">{appointments.filter(a => a.status === "CANCELLED").length}</p>
          <p className="text-sm text-red-600">Annulés</p>
        </div>
      </div>

      {appointments.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center">
          <p className="text-gray-500">Aucun rendez-vous.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((apt) => {
            const patientName = `${apt.patient.user.profile.firstName} ${apt.patient.user.profile.lastName}`;
            const isConfirmed = apt.status === "CONFIRMED";
            const isPending = apt.status === "PENDING";
            const isCancelled = apt.status === "CANCELLED";
            const isPast = new Date(apt.date) < new Date();

            return (
              <div
                key={apt.id}
                className={`bg-white rounded-xl shadow-sm p-4 flex flex-wrap justify-between items-center border-l-4 ${
                  isPending ? "border-l-yellow-500" : 
                  isCancelled ? "border-l-red-500" : 
                  "border-l-green-500"
                }`}
              >
                <div>
                  <p className="font-semibold">{patientName}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} /> {new Date(apt.date).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} />{" "}
                      {new Date(apt.date).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {getStatusBadge(apt.status)}
                  </div>
                  {apt.reason && (
                    <p className="text-sm text-gray-600 mt-2">Motif : {apt.reason}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  {/* ✅ Bouton CONFIRMER */}
                  {isPending && !isPast && (
                    <button
                      onClick={() => confirmAppointment(apt.id)}
                      className="flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    >
                      <CheckCircle size={16} /> Confirmer
                    </button>
                  )}
                  
                  {/* ✅ Bouton ANNULER */}
                  {(isPending || isConfirmed) && !isCancelled && !isPast && (
                    <button
                      onClick={() => cancelAppointment(apt.id, patientName)}
                      className="flex items-center gap-1 bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                    >
                      <XCircle size={16} /> Annuler
                    </button>
                  )}
                  
                  {/* ❌ PAS D'ICÔNE POUBELLE - PAS DE BOUTON SUPPRIMER */}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}