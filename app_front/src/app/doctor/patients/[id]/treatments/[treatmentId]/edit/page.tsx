"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function EditTreatmentPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.id as string;
  const treatmentId = params.treatmentId as string;
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [form, setForm] = useState({
    medication: "", dosage: "", frequency: "",
    startDate: "", endDate: "", description: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    
    fetch(`http://localhost:3001/treatments/${treatmentId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setForm({
          medication: data.medication || "",
          dosage: data.dosage || "",
          frequency: data.frequency || "",
          startDate: data.startDate ? data.startDate.split("T")[0] : "",
          endDate: data.endDate ? data.endDate.split("T")[0] : "",
          description: data.description || "",
        });
      })
      .catch(() => toast.error("Erreur de chargement du traitement"))
      .finally(() => setFetching(false));
  }, [treatmentId, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/treatments/${treatmentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          startDate: form.startDate ? new Date(form.startDate).toISOString() : undefined,
          endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Traitement mis à jour");
      router.push(`/doctor/patients/${patientId}/treatments/${treatmentId}`);
    } catch {
      toast.error("Erreur lors de la modification");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-slate-400 font-medium">
        <Loader2 className="h-8 w-8 animate-spin text-teal-500" />
        <span>Chargement de la prescription actuelle...</span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-teal-600 font-bold text-sm mb-6 transition-colors group">
        <ArrowLeft size={18} className="transform group-hover:-translate-x-1 transition-transform" /> Retour
      </button>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
        <h1 className="text-2xl font-black text-slate-800 tracking-tight mb-6">Ajuster la prescription</h1>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <CustomInput label="Médicament / Traitement *" required value={form.medication} onChange={e => setForm({...form, medication: e.target.value})} />
          <CustomInput label="Dosage (Ex: 500mg) *" required value={form.dosage} onChange={e => setForm({...form, dosage: e.target.value})} />
          <CustomInput label="Fréquence (Ex: 2 fois par jour) *" required value={form.frequency} onChange={e => setForm({...form, frequency: e.target.value})} />
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CustomInput label="Date de début *" type="date" required value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} />
            <CustomInput label="Date de fin (optionnel)" type="date" value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Description / Notes de posologie</label>
            <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm font-medium text-slate-800 focus:outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all resize-none" rows={3} />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => router.back()} className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-sm transition-colors">
              Annuler
            </button>
            <button type="submit" disabled={loading} className="px-5 py-2.5 bg-gradient-to-r from-teal-500 to-sky-500 hover:from-teal-600 hover:to-sky-600 text-white font-bold rounded-xl text-sm shadow-md flex items-center gap-2 transition-all disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={18} />}
              Appliquer les changements
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CustomInput({ label, ...props }: any) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">{label}</label>
      <input {...props} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm font-medium text-slate-800 focus:outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all" />
    </div>
  );
}