"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function EditVisitPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.id as string;
  const visitId = params.visitId as string;
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [form, setForm] = useState({
    date: "", diagnosis: "", treatment: "", notes: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    
    fetch(`http://localhost:3001/visits/${visitId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setForm({
          date: data.date ? new Date(data.date).toISOString().slice(0, 16) : "",
          diagnosis: data.diagnosis || "",
          treatment: data.treatment || "",
          notes: data.notes || "",
        });
      })
      .catch(() => toast.error("Erreur de chargement de la visite"))
      .finally(() => setFetching(false));
  }, [visitId, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/visits/${visitId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          date: form.date ? new Date(form.date).toISOString() : undefined,
          diagnosis: form.diagnosis,
          treatment: form.treatment,
          notes: form.notes,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Rapport de visite modifié");
      router.push(`/doctor/patients/${patientId}/visits/${visitId}`);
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
        <span>Récupération des détails de la consultation...</span>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-teal-600 font-bold text-sm mb-6 transition-colors group">
        <ArrowLeft size={18} className="transform group-hover:-translate-x-1 transition-transform" /> Retour
      </button>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
        <h1 className="text-2xl font-black text-slate-800 tracking-tight mb-6">Modifier le compte-rendu de visite</h1>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Date et heure de consultation</label>
            <input
              type="datetime-local"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm font-medium text-slate-800 focus:outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all"
              required
            />
          </div>

          <CustomTextArea label="Diagnostic Établi" value={form.diagnosis} onChange={e => setForm({...form, diagnosis: e.target.value})} placeholder="Symptômes et diagnostic clinique..." />
          <CustomTextArea label="Traitement Préconisé" value={form.treatment} onChange={e => setForm({...form, treatment: e.target.value})} placeholder="Médications ou recommandations..." />
          <CustomTextArea label="Observations / Notes Privées" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Notes de suivi pour la prochaine consultation..." />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => router.back()} className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-sm transition-colors">
              Fermer
            </button>
            <button type="submit" disabled={loading} className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-sky-500 hover:from-teal-600 hover:to-sky-600 text-white font-bold rounded-xl text-sm shadow-md flex items-center gap-2 transition-all disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={18} />}
              Enregistrer les modifications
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
      <textarea {...props} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm font-medium text-slate-800 focus:outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all resize-none" rows={3} />
    </div>
  );
}