"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, Loader2, User } from "lucide-react";
import toast from "react-hot-toast";

export default function EditPatientPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", address: "",
    dateOfBirth: "", origin: "", maritalStatus: "", occupation: "",
    activity: "", alcohol: "", smoker: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    
    fetch(`http://localhost:3001/doctors/patient/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setForm({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
          dateOfBirth: data.dateOfBirth ? data.dateOfBirth.split("T")[0] : "",
          origin: data.origin || "",
          maritalStatus: data.maritalStatus || "",
          occupation: data.occupation || "",
          activity: data.activity || "",
          alcohol: data.alcohol || "",
          smoker: data.smoker || "",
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
      const res = await fetch(`http://localhost:3001/doctors/patient/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      toast.success("Fiche patient mise à jour");
      router.push(`/doctor/patients/${id}`);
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
        <span>Chargement des données existantes...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-teal-600 font-bold text-sm mb-6 transition-colors group">
        <ArrowLeft size={18} className="transform group-hover:-translate-x-1 transition-transform" /> Retour
      </button>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
        <div className="mb-8 flex items-center gap-3">
          <div className="p-3 bg-teal-50 rounded-2xl text-teal-600">
            <User size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">Modifier le profil du patient</h1>
            <p className="text-xs font-medium text-slate-400 mt-0.5">Les champs sont pré-remplis avec les valeurs actuelles.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <CustomInput label="Prénom *" value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} required />
            <CustomInput label="Nom *" value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} required />
            <CustomInput label="Adresse Email *" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            <CustomInput label="Numéro de Téléphone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            <CustomInput label="Adresse de résidence" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
            <CustomInput label="Date de naissance" type="date" value={form.dateOfBirth} onChange={e => setForm({...form, dateOfBirth: e.target.value})} />
            <CustomInput label="Origine géographique" value={form.origin} onChange={e => setForm({...form, origin: e.target.value})} />
            <CustomInput label="État civil" value={form.maritalStatus} onChange={e => setForm({...form, maritalStatus: e.target.value})} />
            <CustomInput label="Profession" value={form.occupation} onChange={e => setForm({...form, occupation: e.target.value})} />
            <CustomInput label="Niveau d'activité" value={form.activity} onChange={e => setForm({...form, activity: e.target.value})} />
            <CustomInput label="Consommation d'alcool" value={form.alcohol} onChange={e => setForm({...form, alcohol: e.target.value})} />
            <CustomInput label="Statut Fumeur" value={form.smoker} onChange={e => setForm({...form, smoker: e.target.value})} />
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
            <button type="button" onClick={() => router.back()} className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-sm transition-colors">
              Annuler
            </button>
            <button type="submit" disabled={loading} className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-sky-500 hover:from-teal-600 hover:to-sky-600 text-white font-bold rounded-xl text-sm shadow-md flex items-center gap-2 transition-all disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={18} />}
              Mettre à jour le profil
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