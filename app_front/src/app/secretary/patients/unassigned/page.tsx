"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

interface Patient {
  id: string;
  user: { email: string; profile: { firstName: string; lastName: string; phone: string } };
}

export default function UnassignedPatients() {
  const router = useRouter();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState<string | null>(null);

  const fetchPatients = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:3001/secretaries/patients/unassigned", {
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

  const assignPatient = async (patientId: string) => {
    setAssigning(patientId);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/secretaries/patients/${patientId}/assign`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      toast.success("Patient assigné avec succès");
      fetchPatients();
    } catch {
      toast.error("Erreur lors de l'assignation");
    } finally {
      setAssigning(null);
    }
  };

  useEffect(() => { fetchPatients(); }, []);

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div>
      <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-blue-600 mb-6">
        <ArrowLeft size={18} className="mr-1" /> Retour
      </button>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Patients en attente d'assignation</h1>
      {patients.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-gray-500">Aucun patient en attente.</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr><th className="p-3">Nom</th><th className="p-3">Email</th><th className="p-3">Téléphone</th><th className="p-3 text-right">Action</th></tr>
            </thead>
            <tbody>
              {patients.map(p => (
                <tr key={p.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-medium">{p.user.profile.firstName} {p.user.profile.lastName}</td>
                  <td className="p-3 text-sm">{p.user.email}</td>
                  <td className="p-3 text-sm">{p.user.profile.phone || "—"}</td>
                  <td className="p-3 text-right">
                    <button onClick={() => assignPatient(p.id)} disabled={assigning === p.id} className="flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 disabled:opacity-50">
                      <CheckCircle size={16} /> {assigning === p.id ? "Assignation..." : "Assigner"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
           </table>
        </div>
      )}
    </div>
  );
}