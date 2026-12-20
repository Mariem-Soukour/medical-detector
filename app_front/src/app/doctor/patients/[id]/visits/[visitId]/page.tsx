"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export default function VisitDetailPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.id as string;
  const visitId = params.visitId as string;
  const [visit, setVisit] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetch(`http://localhost:3001/visits/${visitId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => setVisit(data))
      .catch(() => toast.error("Visite introuvable"))
      .finally(() => setLoading(false));
  }, [visitId]);

  const handleDelete = async () => {
    if (!confirm("Supprimer cette visite ?")) return;
    const token = localStorage.getItem("token");
    try {
      await fetch(`http://localhost:3001/visits/${visitId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Visite supprimée");
      router.push(`/doctor/patients/${patientId}`);
    } catch {
      toast.error("Erreur suppression");
    }
  };

  if (loading) return <div className="text-center py-10">Chargement...</div>;
  if (!visit) return <div className="text-center py-10">Visite introuvable</div>;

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
          <h1 className="text-2xl font-bold">Visite du {new Date(visit.date).toLocaleString()}</h1>
          <div className="flex gap-2">
            <Link
              href={`/doctor/patients/${patientId}/visits/${visitId}/edit`}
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
          <InfoRow label="Diagnostic" value={visit.diagnosis} />
          <InfoRow label="Traitement" value={visit.treatment} />
          <InfoRow label="Notes" value={visit.notes} />
          <InfoRow
            label="Médecin"
            value={
              visit.doctor?.user?.profile
                ? `${visit.doctor.user.profile.firstName} ${visit.doctor.user.profile.lastName}`
                : "—"
            }
          />
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <span className="text-sm text-gray-500">{label} :</span>
      <p className="font-medium">{value || "—"}</p>
    </div>
  );
}