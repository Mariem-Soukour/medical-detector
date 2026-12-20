"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, X } from "lucide-react";
import toast from "react-hot-toast";

export default function NewTreatmentPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    medication: "",
    dosage: "",
    frequency: "",
    startDate: "",
    endDate: "",
    description: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/doctors/patient/${id}/treatment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          medication: formData.medication,
          dosage: formData.dosage,
          frequency: formData.frequency,
          startDate: formData.startDate,
          endDate: formData.endDate || undefined,
          description: formData.description,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Traitement ajouté");
      router.back();
    } catch {
      toast.error("Erreur lors de l'ajout");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.back()} className="text-gray-600 hover:text-blue-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold">Nouveau traitement</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
        <Input label="Médicament" required value={formData.medication} onChange={e => setFormData({...formData, medication: e.target.value})} />
        <Input label="Dosage" required value={formData.dosage} onChange={e => setFormData({...formData, dosage: e.target.value})} />
        <Input label="Fréquence" placeholder="ex: 2 fois par jour" required value={formData.frequency} onChange={e => setFormData({...formData, frequency: e.target.value})} />
        <Input label="Date de début" type="date" required value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} />
        <Input label="Date de fin (optionnel)" type="date" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} />
        <div>
          <label className="block text-sm font-medium mb-1">Description / Notes</label>
          <textarea
            value={formData.description}
            onChange={e => setFormData({...formData, description: e.target.value})}
            className="w-full p-2 border rounded-lg"
            rows={3}
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button type="submit" disabled={saving} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
            <Save size={18} /> {saving ? "Enregistrement..." : "Ajouter"}
          </button>
          <button type="button" onClick={() => router.back()} className="flex items-center gap-2 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300">
            <X size={18} /> Annuler
          </button>
        </div>
      </form>
    </div>
  );
}

function Input({ label, ...props }: any) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input {...props} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
    </div>
  );
}