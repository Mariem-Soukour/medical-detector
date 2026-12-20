"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Calendar, Plus, CheckCircle, XCircle, Trash2, Clock, Edit, Save, X } from "lucide-react";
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
  doctor: {
    id: string;
    user: { profile: { firstName: string; lastName: string } };
  };
}

interface Doctor {
  id: string;
  user: { profile: { firstName: string; lastName: string } };
}

export default function SecretaryAppointments() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [editForm, setEditForm] = useState({ date: "", reason: "", doctorId: "" });
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchAppointments(token);
    fetchDoctors(token);
  }, []);

  const fetchAppointments = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/secretaries/appointments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      // Trier par date (plus récent d'abord)
      data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setAppointments(data);
    } catch {
      toast.error("Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/secretaries/doctors", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setDoctors(data);
      }
    } catch {}
  };

  const respond = async (id: string, accepted: boolean) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/secretaries/appointments/${id}/respond`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ accepted }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Erreur");
      }
      toast.success(accepted ? "Rendez-vous confirmé" : "Rendez-vous refusé et annulé");
      fetchAppointments(token!);
    } catch (err: any) {
      toast.error(err.message || "Erreur");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer définitivement ce rendez-vous ?")) return;
    const token = localStorage.getItem("token");
    try {
      await fetch(`http://localhost:3001/secretaries/appointments/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Rendez-vous supprimé");
      fetchAppointments(token!);
    } catch {
      toast.error("Erreur suppression");
    }
  };

  const openEditModal = (apt: Appointment) => {
    setEditingAppointment(apt);
    setEditForm({
      date: apt.date.slice(0, 16),
      reason: apt.reason || "",
      doctorId: apt.doctor.id,
    });
  };

  const handleUpdateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAppointment) return;
    setSubmitting(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/secretaries/appointments/${editingAppointment.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          date: editForm.date,
          reason: editForm.reason,
          doctorId: editForm.doctorId,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Erreur");
      }
      toast.success("Rendez-vous modifié");
      setEditingAppointment(null);
      fetchAppointments(token!);
    } catch (err: any) {
      toast.error(err.message || "Erreur modification");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-800 flex items-center gap-1"><CheckCircle size={12} /> Confirmé</span>;
      case "PENDING":
        return <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-800 flex items-center gap-1"><Clock size={12} /> En attente</span>;
      case "CANCELLED":
        return <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-800 flex items-center gap-1"><XCircle size={12} /> Annulé</span>;
      case "COMPLETED":
        return <span className="px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-800 flex items-center gap-1"><CheckCircle size={12} /> Terminé</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  // Séparer les rendez-vous par statut pour le dashboard
  const pendingAppointments = appointments.filter(apt => apt.status === "PENDING");
  const confirmedAppointments = appointments.filter(apt => apt.status === "CONFIRMED");
  const cancelledAppointments = appointments.filter(apt => apt.status === "CANCELLED");
  const completedAppointments = appointments.filter(apt => apt.status === "COMPLETED");

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Gestion des rendez-vous</h1>
        <Link
          href="/secretary/appointments/new"
          className="flex items-center gap-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus size={18} /> Nouveau rendez-vous
        </Link>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
          <p className="text-2xl font-bold text-yellow-700">{pendingAppointments.length}</p>
          <p className="text-sm text-yellow-600">En attente</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <p className="text-2xl font-bold text-green-700">{confirmedAppointments.length}</p>
          <p className="text-sm text-green-600">Confirmés</p>
        </div>
        <div className="bg-red-50 rounded-xl p-4 border border-red-200">
          <p className="text-2xl font-bold text-red-700">{cancelledAppointments.length}</p>
          <p className="text-sm text-red-600">Annulés</p>
        </div>
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
          <p className="text-2xl font-bold text-blue-700">{completedAppointments.length}</p>
          <p className="text-sm text-blue-600">Terminés</p>
        </div>
      </div>

      {appointments.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-gray-500">Aucun rendez-vous.</div>
      ) : (
        <div className="space-y-4">
          {appointments.map((apt) => {
            const isPast = new Date(apt.date) < new Date();
            const isPending = apt.status === "PENDING" && !isPast;
            const isCancelled = apt.status === "CANCELLED";
            const isConfirmed = apt.status === "CONFIRMED";
            
            return (
              <div key={apt.id} className={`bg-white rounded-xl shadow-sm p-4 flex flex-wrap justify-between items-center border-l-4 ${
                isPending ? "border-l-yellow-500" : 
                isCancelled ? "border-l-red-500" : 
                isConfirmed ? "border-l-green-500" : "border-l-gray-500"
              }`}>
                <div>
                  <p className="font-semibold">
                    {apt.patient.user.profile.firstName} {apt.patient.user.profile.lastName}
                  </p>
                  <p className="text-sm text-gray-500">
                    avec Dr. {apt.doctor.user.profile.firstName} {apt.doctor.user.profile.lastName}
                  </p>
                  <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                    <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(apt.date).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><Clock size={14} /> {new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {getStatusBadge(apt.status)}
                  </div>
                  {apt.reason && <p className="text-sm text-gray-600 mt-1">Motif : {apt.reason}</p>}
                </div>
                <div className="flex gap-2">
                  {/* Boutons pour les rendez-vous en attente */}
                  {isPending && (
                    <>
                      <button 
                        onClick={() => respond(apt.id, true)} 
                        className="flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                      >
                        <CheckCircle size={16} /> Confirmer
                      </button>
                      <button 
                        onClick={() => respond(apt.id, false)} 
                        className="flex items-center gap-1 bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                      >
                        <XCircle size={16} /> Refuser
                      </button>
                    </>
                  )}
                  {/* Boutons pour les rendez-vous non passés (modification/suppression) */}
                  {!isPast && !isCancelled && (
                    <>
                      <button onClick={() => openEditModal(apt)} className="text-blue-600 hover:text-blue-800 p-2">
                        <Edit size={16} />
                      </button>
                      <button onClick={() => handleDelete(apt.id)} className="text-red-600 hover:text-red-800 p-2">
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal d'édition */}
      {editingAppointment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Modifier le rendez-vous</h2>
              <button onClick={() => setEditingAppointment(null)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleUpdateAppointment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Date et heure</label>
                <input
                  type="datetime-local"
                  value={editForm.date}
                  onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Médecin</label>
                <select
                  value={editForm.doctorId}
                  onChange={(e) => setEditForm({ ...editForm, doctorId: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                  required
                >
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      Dr. {doc.user.profile.firstName} {doc.user.profile.lastName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Motif</label>
                <textarea
                  value={editForm.reason}
                  onChange={(e) => setEditForm({ ...editForm, reason: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                  rows={2}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingAppointment(null)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  <Save size={16} /> {submitting ? "Enregistrement..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}