"use client";

import { useEffect, useState } from "react";
import { User, Mail, Phone, Briefcase, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

interface Secretary {
  id: string;
  user: { email: string; profile?: { firstName?: string; lastName?: string; phone?: string } };
  doctor: { user: { profile?: { firstName?: string; lastName?: string } } };
  clinicCode: string;
}

export default function AdminSecretaries() {
  const [secretaries, setSecretaries] = useState<Secretary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSecretaries = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:3001/admin/secretaries", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setSecretaries(data);
    } catch {
      toast.error("Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  const deleteSecretary = async (id: string) => {
    if (!confirm("Supprimer cette secrétaire ?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/admin/secretaries/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      toast.success("Secrétaire supprimée");
      fetchSecretaries();
    } catch {
      toast.error("Erreur");
    }
  };

  useEffect(() => {
    fetchSecretaries();
  }, []);

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Secrétaires inscrites</h2>
      <div className="grid gap-4">
        {secretaries.map((sec) => {
          const userProfile = sec.user?.profile || {};
          const doctorProfile = sec.doctor?.user?.profile || {};
          return (
            <div key={sec.id} className="bg-white rounded-xl shadow-sm p-4 flex flex-wrap justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Briefcase size={20} className="text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold">{userProfile.firstName || ''} {userProfile.lastName || ''}</p>
                  <div className="flex gap-3 text-sm text-gray-500">
                    <Mail size={14} /> {sec.user?.email || ''}
                    <Phone size={14} className="ml-2" /> {userProfile.phone || ''}
                  </div>
                </div>
              </div>
              <div className="text-right text-sm">
                <p>Médecin : Dr. {doctorProfile.firstName || ''} {doctorProfile.lastName || ''}</p>
                <p>Code clinique : {sec.clinicCode}</p>
                <button onClick={() => deleteSecretary(sec.id)} className="mt-2 text-red-500 hover:text-red-700">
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