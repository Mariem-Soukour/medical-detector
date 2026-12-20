"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import toast from "react-hot-toast";

interface Doctor {
  id: string;
  user: { profile: { firstName: string; lastName: string } };
  specialty?: string;
}

export default function EditPatientPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    address: "",
    gender: "",
    doctorId: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    // Charger les informations du patient
    fetch(`http://localhost:3001/secretaries/patients/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setForm({
          firstName: data.user?.profile?.firstName || "",
          lastName: data.user?.profile?.lastName || "",
          email: data.user?.email || "",
          phone: data.user?.profile?.phone || "",
          dateOfBirth: data.user?.profile?.dateOfBirth ? data.user.profile.dateOfBirth.split("T")[0] : "",
          address: data.user?.profile?.address || "",
          gender: data.user?.profile?.gender || "",
          doctorId: data.doctorId || "",
        });
      })
      .catch(() => toast.error("Erreur chargement patient"))
      .finally(() => setFetching(false));

    // Charger la liste des médecins via le nouvel endpoint secrétaire
    fetch("http://localhost:3001/secretaries/doctors", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setDoctors(Array.isArray(data) ? data : []))
      .catch(() => setDoctors([]));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/secretaries/patients/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Erreur");
      }
      toast.success("Patient mis à jour");
      router.push("/secretary/patients");
    } catch (err: any) {
      toast.error(err.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-blue-600 mb-6">
        <ArrowLeft size={18} className="mr-1" /> Retour
      </button>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold mb-6">Modifier le patient</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Prénom" value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} required />
            <Input label="Nom" value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} required />
            <Input label="Email" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            <Input label="Téléphone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            <Input label="Date de naissance" type="date" value={form.dateOfBirth} onChange={e => setForm({...form, dateOfBirth: e.target.value})} />
            <Input label="Adresse" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
            <div>
              <label className="block text-sm font-medium mb-1">Genre</label>
              <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} className="w-full p-2 border rounded-lg">
                <option value="">--</option>
                <option value="MALE">Homme</option>
                <option value="FEMALE">Femme</option>
                <option value="OTHER">Autre</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Médecin traitant</label>
              <select value={form.doctorId} onChange={e => setForm({...form, doctorId: e.target.value})} className="w-full p-2 border rounded-lg">
                <option value="">-- Sélectionner --</option>
                {doctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    Dr. {doc.user.profile.firstName} {doc.user.profile.lastName} {doc.specialty ? `(${doc.specialty})` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end pt-4">
            <button type="submit" disabled={loading} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
              <Save size={18} /> {loading ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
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