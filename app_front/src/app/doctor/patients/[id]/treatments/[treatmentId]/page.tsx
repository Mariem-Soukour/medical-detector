"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export default function TreatmentDetailPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.id as string;
  const treatmentId = params.treatmentId as string;
  const [treatment, setTreatment] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetch(`http://localhost:3001/treatments/${treatmentId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => setTreatment(data))
      .catch(() => toast.error("Traitement introuvable"))
      .finally(() => setLoading(false));
  }, [treatmentId]);

  const handleDelete = async () => {
    if (!confirm("Supprimer ce traitement ?")) return;
    const token = localStorage.getItem("token");
    try {
      await fetch(`http://localhost:3001/treatments/${treatmentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Traitement supprimé");
      router.push(`/doctor/patients/${patientId}`);
    } catch {
      toast.error("Erreur suppression");
    }
  };

  if (loading) return <div className="text-center py-10">Chargement...</div>;
  if (!treatment) return <div className="text-center py-10">Traitement introuvable</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => router.back()}
        className="flex items-center text-gray-600 hover:text-blue-600 mb-6"
      >
        <ArrowLeft size={18} className="mr-1" /> Retour
      </button>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-2xl font-bold">{treatment.medication}</h1>
          <div className="flex gap-2">
            <Link
              href={`/doctor/patients/${patientId}/treatments/${treatmentId}/edit`}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded"
            >
              <Edit size={18} />
            </Link>
            <button onClick={handleDelete} className="p-2 text-red-600 hover:bg-red-50 rounded">
              <Trash2 size={18} />
            </button>
          </div>
        </div>
        <div className="space-y-3">
          <InfoRow label="Dosage" value={treatment.dosage} />
          <InfoRow label="Fréquence" value={treatment.frequency} />
          <InfoRow label="Début" value={new Date(treatment.startDate).toLocaleDateString()} />
          {treatment.endDate && <InfoRow label="Fin" value={new Date(treatment.endDate).toLocaleDateString()} />}
          {treatment.description && <InfoRow label="Notes" value={treatment.description} />}
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-sm text-gray-500">{label} :</span>
      <p className="font-medium">{value || "—"}</p>
    </div>
  );
}