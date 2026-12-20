"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export default function TreatmentsListPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [treatments, setTreatments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTreatments = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    try {
      const medRes = await fetch(`http://localhost:3001/doctors/patient/${id}/medical-record`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!medRes.ok) throw new Error();
      const medData = await medRes.json();
      setTreatments(medData.treatments || []);
    } catch {
      toast.error("Erreur de chargement des traitements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTreatments();
  }, [id]);

  const handleDelete = async (treatmentId: string) => {
    if (!confirm("Supprimer ce traitement ?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/treatments/${treatmentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      toast.success("Traitement supprimé");
      fetchTreatments();
    } catch {
      toast.error("Erreur lors de la suppression");
    }
  };

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-blue-600">
          <ArrowLeft size={18} className="mr-1" /> Retour
        </button>
        <Link
          href={`/doctor/patients/${id}/treatments/new`}
          className="flex items-center gap-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
        >
          <Plus size={16} /> Nouveau traitement
        </Link>
      </div>

      <h1 className="text-2xl font-bold mb-6">Traitements du patient</h1>

      {treatments.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center">
          <p className="text-gray-500">Aucun traitement enregistré.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="p-3">Médicament</th>
                <th className="p-3">Dosage</th>
                <th className="p-3">Fréquence</th>
                <th className="p-3">Début</th>
                <th className="p-3">Fin</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {treatments.map((t) => (
                <tr key={t.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-medium">{t.medication}</td>
                  <td className="p-3">{t.dosage}</td>
                  <td className="p-3">{t.frequency}</td>
                  <td className="p-3">{new Date(t.startDate).toLocaleDateString()}</td>
                  <td className="p-3">{t.endDate ? new Date(t.endDate).toLocaleDateString() : "—"}</td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/doctor/patients/${id}/treatments/${t.id}`} className="text-blue-600 hover:text-blue-800">
                        <Pencil size={16} />
                      </Link>
                      <button onClick={() => handleDelete(t.id)} className="text-red-600 hover:text-red-800">
                        <Trash2 size={16} />
                      </button>
                    </div>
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