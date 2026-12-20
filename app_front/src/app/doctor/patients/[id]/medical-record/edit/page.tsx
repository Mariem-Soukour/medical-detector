"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function EditMedicalRecordPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [form, setForm] = useState({
    bloodType: "", allergies: "", chronicDiseases: "",
    currentMedications: "", surgeries: "", familyHistory: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }

    fetch(`http://localhost:3001/doctors/patient/${id}/medical-record`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setForm({
          bloodType: data.bloodType || "",
          allergies: data.allergies || "",
          chronicDiseases: data.chronicDiseases || "",
          currentMedications: data.currentMedications || "",
          surgeries: data.surgeries || "",
          familyHistory: data.familyHistory || "",
        });
      })
      .catch(() => toast.error("Erreur de chargement"))
      .finally(() => setFetching(false));
  }, [id, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/doctors/patient/${id}/medical-record`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      toast.success("Dossier médical synchronisé");
      router.push(`/doctor/patients/${id}/medical-record`);
    } catch {
      toast.error("Erreur lors de la mise à jour");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-slate-400 font-medium">
        <Loader2 className="h-8 w-8 animate-spin text-teal-500" />
        <span>Récupération des antécédents médicaux...</span>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-teal-600 font-bold text-sm mb-6 transition-colors group">
        <ArrowLeft size={18} className="transform group-hover:-translate-x-1 transition-transform" /> Annuler et retourner
      </button>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Mettre à jour le Dossier Médical</h1>
          <p className="text-xs font-medium text-slate-400 mt-0.5">Modifiez l'historique de base et les contre-indications du patient.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Groupe Sanguin</label>
            <input 
              type="text" 
              value={form.bloodType} 
              onChange={e => setForm({...form, bloodType: e.target.value})} 
              placeholder="Ex: O+, AB-"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm font-medium text-slate-800 focus:outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all"
            />
          </div>

          <CustomTextArea label="Allergies connues" value={form.allergies} onChange={e => setForm({...form, allergies: e.target.value})} placeholder="Alimentaires, médicamenteuses..." />
          <CustomTextArea label="Maladies Chroniques" value={form.chronicDiseases} onChange={e => setForm({...form, chronicDiseases: e.target.value})} placeholder="Diabète, Hypertension..." />
          <CustomTextArea label="Traitements en cours" value={form.currentMedications} onChange={e => setForm({...form, currentMedications: e.target.value})} placeholder="Détails des prescriptions actuelles..." />
          <CustomTextArea label="Antécédents Chirurgicaux" value={form.surgeries} onChange={e => setForm({...form, surgeries: e.target.value})} placeholder="Opérations passées et dates..." />
          <CustomTextArea label="Antécédents Familiaux" value={form.familyHistory} onChange={e => setForm({...form, familyHistory: e.target.value})} placeholder="Maladies héréditaires..." />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => router.back()} className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-sm transition-colors">
              Fermer
            </button>
            <button type="submit" disabled={loading} className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-sky-500 hover:from-teal-600 hover:to-sky-600 text-white font-bold rounded-xl text-sm shadow-md flex items-center gap-2 transition-all disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={18} />}
              Sauvegarder le dossier
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CustomTextArea({ label, ...props }: any) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">{label}</label>
      <textarea {...props} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm font-medium text-slate-800 focus:outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all resize-none" rows={2} />
    </div>
  );
}