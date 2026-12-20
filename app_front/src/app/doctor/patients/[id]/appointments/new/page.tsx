"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Calendar } from "lucide-react";
import toast from "react-hot-toast";

export default function NewAppointmentPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    date: "",
    reason: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.date) {
      toast.error("Veuillez sélectionner une date et heure");
      return;
    }
    
    setLoading(true);
    const token = localStorage.getItem("token");
    const doctorData = JSON.parse(localStorage.getItem("user") || "{}");
    
    try {
      const res = await fetch("http://localhost:3001/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          patientId: id,
          doctorId: doctorData.id,
          date: form.date,
          reason: form.reason,
        }),
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Erreur lors de la création");
      }
      
      toast.success("Rendez-vous créé avec succès");
      router.push(`/doctor/patients/${id}`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <button 
        onClick={() => router.back()} 
        className="flex items-center text-gray-600 hover:text-blue-600 mb-6 transition"
      >
        <ArrowLeft size={18} className="mr-1" /> Retour
      </button>
      
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold mb-6">Nouveau rendez-vous</h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Date et heure *</label>
            <input
              type="datetime-local"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
              min={new Date().toISOString().slice(0, 16)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Motif (optionnel)</label>
            <textarea
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Consultation, suivi médical..."
            />
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
            >
              <Calendar size={18} />
              {loading ? "Création..." : "Créer le rendez-vous"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}