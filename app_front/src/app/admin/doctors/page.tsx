"use client";

import { useEffect, useState } from "react";
import { User, Mail, Phone, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

interface Doctor {
  id: string;
  user: { email: string; profile?: { firstName?: string; lastName?: string; phone?: string } };
  specialty: string;
  licenseNumber: string;
}

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDoctors = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:3001/admin/doctors", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setDoctors(data);
    } catch {
      toast.error("Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  const deleteDoctor = async (id: string) => {
    if (!confirm("Supprimer définitivement ce médecin ?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/admin/doctors/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      toast.success("Médecin supprimé");
      fetchDoctors();
    } catch {
      toast.error("Erreur");
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Médecins inscrits</h2>
      <div className="grid gap-4">
        {doctors.map((doc) => {
          const profile = doc.user?.profile || {};
          return (
            <div key={doc.id} className="bg-white rounded-xl shadow-sm p-4 flex flex-wrap justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                  <User size={20} className="text-teal-600" />
                </div>
                <div>
                  <p className="font-semibold">{profile.firstName || ''} {profile.lastName || ''}</p>
                  <div className="flex gap-3 text-sm text-gray-500">
                    <Mail size={14} /> {doc.user?.email || ''}
                    <Phone size={14} className="ml-2" /> {profile.phone || ''}
                  </div>
                </div>
              </div>
              <div className="text-right text-sm">
                <p>Spécialité : {doc.specialty || "—"}</p>
                <p>Licence : {doc.licenseNumber}</p>
                <button onClick={() => deleteDoctor(doc.id)} className="mt-2 text-red-500 hover:text-red-700">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}