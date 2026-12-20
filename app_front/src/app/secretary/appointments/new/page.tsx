"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar } from "lucide-react";
import toast from "react-hot-toast";

interface Patient {
  id: string;
  user: { profile: { firstName: string; lastName: string } };
  doctor?: {
    user: { profile: { firstName: string; lastName: string } };
  };
  doctorName?: string;
}

export default function NewAppointmentPage() {
  const router = useRouter();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [form, setForm] = useState({ patientId: "", date: "", reason: "" });
  const [loading, setLoading] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    // Charger les patients assignés (ceux avec un médecin)
    fetch("http://localhost:3001/secretaries/patients/search", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        // data contient déjà doctorName via le backend
        setPatients(Array.isArray(data) ? data : []);
      })
      .catch(() => setPatients([]));
  }, []);

  const handlePatientChange = (patientId: string) => {
    setForm({ ...form, patientId });
    const patient = patients.find(p => p.id === patientId);
    setSelectedPatient(patient || null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientId || !form.date) {
      toast.error("Veuillez sélectionner un patient et une date");
      return;
    }
    if (selectedPatient && !selectedPatient.doctorName) {
      toast.error("Ce patient n'a pas de médecin assigné. Veuillez d'abord lui assigner un médecin.");
      return;
    }
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:3001/secretaries/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          patientId: form.patientId,
          date: form.date,
          reason: form.reason,
          // doctorId n'est pas envoyé
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Erreur");
      }
      toast.success("Rendez-vous créé");
      router.push("/secretary/appointments");
    } catch (err: any) {
      toast.error(err.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-blue-600 mb-6">
        <ArrowLeft size={18} className="mr-1" /> Retour
      </button>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold mb-6">Nouveau rendez-vous</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Patient (médecin traitant automatique)</label>
            <select
              value={form.patientId}
              onChange={e => handlePatientChange(e.target.value)}
              required
              className="w-full p-2 border rounded-lg"
            >
              <option value="">-- Sélectionner un patient --</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.user.profile.firstName} {p.user.profile.lastName}
                  {p.doctorName ? ` (Médecin: ${p.doctorName})` : " (Aucun médecin)"}
                </option>
              ))}
            </select>
            {selectedPatient && selectedPatient.doctorName && (
              <p className="text-sm text-green-600 mt-1">
                Médecin traitant : {selectedPatient.doctorName}
              </p>
            )}
            {selectedPatient && !selectedPatient.doctorName && (
              <p className="text-sm text-red-600 mt-1">
                Ce patient n'a pas de médecin assigné. Veuillez d'abord lui assigner un médecin.
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date et heure</label>
            <input
              type="datetime-local"
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
              required
              className="w-full p-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Motif (optionnel)</label>
            <textarea
              value={form.reason}
              onChange={e => setForm({ ...form, reason: e.target.value })}
              className="w-full p-2 border rounded-lg"
              rows={3}
            />
          </div>
          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={loading || (selectedPatient && !selectedPatient.doctorName)}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Calendar size={18} /> {loading ? "Création..." : "Créer le rendez-vous"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}