"use client";

import { useEffect, useState } from "react";
import { User, Mail, Phone, CheckCircle, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

interface Patient {
  id: string;
  user: { email: string; profile?: { firstName?: string; lastName?: string; phone?: string } };
  isActive: boolean;
  doctorId?: string;
}

export default function AdminPatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPatients = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:3001/admin/patients", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setPatients(data);
    } catch {
      toast.error("Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  const activatePatient = async (id: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/admin/patients/${id}/activate`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      toast.success("Patient activé");
      fetchPatients();
    } catch {
      toast.error("Erreur");
    }
  };

  const deletePatient = async (id: string) => {
    if (!confirm("Supprimer ce patient ?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/admin/patients/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      toast.success("Patient supprimé");
      fetchPatients();
    } catch {
      toast.error("Erreur");
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Patients inscrits</h2>
      <div className="grid gap-4">
        {patients.map((patient) => {
          const profile = patient.user?.profile || {};
          return (
            <div key={patient.id} className="bg-white rounded-xl shadow-sm p-4 flex flex-wrap justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <User size={20} className="text-purple-600" />
                </div>
                <div>
                  <p className="font-semibold">{profile.firstName || ''} {profile.lastName || ''}</p>
                  <div className="flex gap-3 text-sm text-gray-500">
                    <Mail size={14} /> {patient.user?.email || ''}
                    <Phone size={14} className="ml-2" /> {profile.phone || ''}
                  </div>
                </div>
              </div>
              <div className="text-right text-sm">
                <p>Statut : {patient.isActive ? <span className="text-green-600">Actif</span> : <span className="text-red-600">Inactif</span>}</p>
                <p>Médecin : {patient.doctorId || "Non assigné"}</p>
                <div className="flex gap-2 justify-end mt-2">
                  {!patient.isActive && (
                    <button onClick={() => activatePatient(patient.id)} className="text-teal-500 hover:text-teal-700">
                      <CheckCircle size={18} />
                    </button>
                  )}
                  <button onClick={() => deletePatient(patient.id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}