"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar, Clock, XCircle, ArrowLeft, PlusCircle,
  CheckCircle, AlertCircle, Edit, Save, CalendarDays
} from "lucide-react";
import toast from "react-hot-toast";

interface Appointment {
  id: string;
  date: string;
  reason?: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  doctor: {
    id: string;
    user: { profile: { firstName: string; lastName: string } };
    specialty: string;
  };
}

interface Doctor {
  id: string;
  name: string;
  specialty: string;
}

export default function AppointmentsPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newReason, setNewReason] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fetchAppointments = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:3001/patients/appointments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        data.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setAppointments(data);
      } else {
        toast.error("Erreur de chargement des rendez-vous");
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur réseau");
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    setLoadingDoctors(true);
    try {
      const res = await fetch("http://localhost:3001/doctors/list");
      if (res.ok) {
        const data = await res.json();
        setDoctors(data);
      } else {
        setDoctors([]);
      }
    } catch {
      setDoctors([]);
    } finally {
      setLoadingDoctors(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchDoctors();
  }, []);

  const handleCreateAppointment = async () => {
    if (!newDate || !selectedDoctorId) {
      toast.error("Veuillez choisir un médecin et une date");
      return;
    }
    setCreating(true);
    setSuggestions([]);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:3001/patients/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId: selectedDoctorId,
          date: newDate,
          reason: newReason,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.suggestions && Array.isArray(data.suggestions) && data.suggestions.length > 0) {
          setSuggestions(data.suggestions);
          toast.error(data.message || "Créneau non disponible. 45 minutes sont requises entre deux rendez-vous.");
        } else {
          throw new Error(data.message || "Erreur lors de la création");
        }
      } else {
        toast.success("Rendez-vous créé avec succès !");
        setShowCreateForm(false);
        setNewDate("");
        setNewReason("");
        setSelectedDoctorId("");
        setSuggestions([]);
        fetchAppointments();
      }
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de la création");
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateAppointment = async () => {
    if (!editingAppointment) return;
    if (!newDate) {
      toast.error("Veuillez choisir une nouvelle date");
      return;
    }
    
    setUpdating(true);
    setSuggestions([]);
    const token = localStorage.getItem("token");
    
    try {
      const res = await fetch(`http://localhost:3001/patients/appointments/${editingAppointment.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId: editingAppointment.doctor.id,
          date: newDate,
          reason: newReason || editingAppointment.reason,
        }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        if (data.suggestions && Array.isArray(data.suggestions) && data.suggestions.length > 0) {
          setSuggestions(data.suggestions);
          toast.error(data.message || "Créneau non disponible. 45 minutes sont requises entre deux rendez-vous.");
        } else {
          throw new Error(data.message || "Erreur lors de la modification");
        }
      } else {
        toast.success("Rendez-vous modifié avec succès ! En attente de confirmation.");
        setEditingAppointment(null);
        setNewDate("");
        setNewReason("");
        setSuggestions([]);
        fetchAppointments();
      }
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de la modification");
    } finally {
      setUpdating(false);
    }
  };

  const cancelAppointment = async (id: string) => {
    if (!confirm("Annuler ce rendez-vous ?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:3001/patients/appointments/cancel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ appointmentId: id }),
      });
      if (!res.ok) throw new Error();
      toast.success("Rendez-vous annulé");
      fetchAppointments();
    } catch (err) {
      toast.error("Impossible d'annuler");
    }
  };

  const openEditForm = (apt: Appointment) => {
    const appointmentDate = new Date(apt.date);
    const now = new Date();
    
    if (appointmentDate < now) {
      toast.error("Impossible de modifier un rendez-vous passé");
      return;
    }
    
    if (apt.status === "CANCELLED") {
      toast.error("Impossible de modifier un rendez-vous annulé");
      return;
    }
    
    if (apt.status === "COMPLETED") {
      toast.error("Impossible de modifier un rendez-vous terminé");
      return;
    }
    
    setEditingAppointment(apt);
    setNewDate(apt.date);
    setNewReason(apt.reason || "");
    setSelectedDoctorId(apt.doctor.id);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-green-100 text-green-800"><CheckCircle size={12} /> Confirmé</span>;
      case "PENDING":
        return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800"><AlertCircle size={12} /> En attente</span>;
      case "CANCELLED":
        return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-red-100 text-red-800"><XCircle size={12} /> Annulé</span>;
      case "COMPLETED":
        return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"><CheckCircle size={12} /> Terminé</span>;
      default: return null;
    }
  };

  const now = new Date();
  const upcoming = appointments.filter(apt => new Date(apt.date) >= now && apt.status !== "CANCELLED");
  const past = appointments.filter(apt => new Date(apt.date) < now || apt.status === "CANCELLED");

  if (loading) return <div className="text-center py-10">Chargement des rendez-vous...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => router.push("/patient")} className="flex items-center text-gray-600 hover:text-blue-600 mb-6 transition">
        <ArrowLeft size={18} className="mr-1" /> Retour au tableau de bord
      </button>

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Mes rendez-vous</h1>
        <button
          onClick={() => {
            setShowCreateForm(!showCreateForm);
            setEditingAppointment(null);
            setSuggestions([]);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-sm"
        >
          <PlusCircle size={18} /> Demander un rendez-vous
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-white rounded-xl shadow p-6 mb-8 border">
          <h2 className="text-lg font-semibold mb-4">Nouvelle demande</h2>
          
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800 flex items-center gap-2">
              <CalendarDays size={16} />
              Les rendez-vous durent 45 minutes. Un délai de 45 minutes est requis entre chaque rendez-vous.
            </p>
          </div>
          
          {loadingDoctors ? (
            <p>Chargement des médecins...</p>
          ) : doctors.length === 0 ? (
            <p className="text-red-500">Aucun médecin disponible pour le moment.</p>
          ) : (
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Choisissez un médecin *</label>
              <select
                value={selectedDoctorId}
                onChange={(e) => setSelectedDoctorId(e.target.value)}
                className="w-full p-3 border rounded-lg"
              >
                <option value="">-- Sélectionner un médecin --</option>
                {doctors.map(doc => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} {doc.specialty ? `(${doc.specialty})` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Date et heure souhaitées</label>
              <input
                type="datetime-local"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full p-3 border rounded-lg"
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Motif (optionnel)</label>
              <input
                type="text"
                placeholder="Motif"
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                className="w-full p-3 border rounded-lg"
              />
            </div>
            
            {suggestions.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-yellow-800 font-medium mb-2">
                  <AlertCircle size={18} /> Créneaux disponibles suggérés
                </div>
                <div className="space-y-2">
                  {suggestions.map((slot, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => { setNewDate(slot); setSuggestions([]); }}
                      className="block w-full text-left p-2 bg-white rounded border hover:bg-blue-50"
                    >
                      {new Date(slot).toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            <button
              onClick={handleCreateAppointment}
              disabled={creating || !selectedDoctorId}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {creating ? "Vérification..." : "Confirmer le rendez-vous"}
            </button>
          </div>
        </div>
      )}

      {editingAppointment && (
        <div className="bg-white rounded-xl shadow p-6 mb-8 border-2 border-blue-300">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Edit size={18} className="text-blue-600" />
              Modifier le rendez-vous du {new Date(editingAppointment.date).toLocaleDateString()}
            </h2>
            <button
              onClick={() => {
                setEditingAppointment(null);
                setNewDate("");
                setNewReason("");
                setSuggestions([]);
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <XCircle size={20} />
            </button>
          </div>
          
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <AlertCircle size={14} className="inline mr-1" />
              Après modification, votre rendez-vous sera en attente de confirmation par le médecin.
            </p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nouvelle date et heure *</label>
              <input
                type="datetime-local"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full p-3 border rounded-lg"
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Nouveau motif (optionnel)</label>
              <input
                type="text"
                placeholder="Motif"
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                className="w-full p-3 border rounded-lg"
              />
            </div>
            
            {suggestions.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-yellow-800 font-medium mb-2">
                  <AlertCircle size={18} /> Créneaux disponibles suggérés
                </div>
                <div className="space-y-2">
                  {suggestions.map((slot, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => { setNewDate(slot); setSuggestions([]); }}
                      className="block w-full text-left p-2 bg-white rounded border hover:bg-blue-50"
                    >
                      {new Date(slot).toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            <div className="flex gap-3">
              <button
                onClick={handleUpdateAppointment}
                disabled={updating || !newDate}
                className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Save size={18} />
                {updating ? "Enregistrement..." : "Enregistrer la modification"}
              </button>
              <button
                onClick={() => {
                  setEditingAppointment(null);
                  setNewDate("");
                  setNewReason("");
                  setSuggestions([]);
                }}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-10">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Calendar size={20} className="text-blue-600" /> À venir</h2>
        {upcoming.length === 0 ? (
          <p className="text-gray-500 bg-gray-50 p-4 rounded-lg text-center">Aucun rendez-vous programmé.</p>
        ) : (
          <div className="space-y-4">
            {upcoming.map((apt) => {
              const isPast = new Date(apt.date) < new Date();
              const isEditable = apt.status !== "CANCELLED" && apt.status !== "COMPLETED" && !isPast;
              return (
                <div key={apt.id} className="bg-white rounded-xl shadow-sm p-5 border hover:shadow-md transition">
                  <div className="flex flex-wrap justify-between items-start gap-4">
                    <div className="flex-1">
                      <p className="font-semibold">Dr. {apt.doctor.user.profile.firstName} {apt.doctor.user.profile.lastName}</p>
                      <p className="text-sm text-gray-500">{apt.doctor.specialty || "Médecin généraliste"}</p>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 mt-2">
                        <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(apt.date).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1"><Clock size={14} /> {new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {getStatusBadge(apt.status)}
                      </div>
                      {apt.reason && <p className="text-sm text-gray-600 mt-2">Motif : {apt.reason}</p>}
                    </div>
                    <div className="flex gap-2">
                      {isEditable && (
                        <button 
                          onClick={() => openEditForm(apt)} 
                          className="text-blue-500 hover:text-blue-700"
                          title="Modifier le rendez-vous"
                        >
                          <Edit size={20} />
                        </button>
                      )}
                      {apt.status !== "CANCELLED" && apt.status !== "COMPLETED" && !isPast && (
                        <button onClick={() => cancelAppointment(apt.id)} className="text-red-500 hover:text-red-700">
                          <XCircle size={20} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {past.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Clock size={20} className="text-gray-500" /> Passés</h2>
          <div className="space-y-3">
            {past.map((apt) => (
              <div key={apt.id} className="bg-gray-50 rounded-lg p-4 border opacity-80">
                <div>
                  <p className="font-medium">Dr. {apt.doctor.user.profile.firstName} {apt.doctor.user.profile.lastName}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500 mt-1">
                    <span>{new Date(apt.date).toLocaleDateString()}</span>
                    <span>{new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {getStatusBadge(apt.status)}
                  </div>
                  {apt.reason && <p className="text-sm text-gray-500 mt-1">Motif : {apt.reason}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}