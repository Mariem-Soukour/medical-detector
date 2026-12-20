"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pill } from "lucide-react";
import toast from "react-hot-toast";

export default function TreatmentsPage() {
  const router = useRouter();
  const [treatments, setTreatments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    fetchTreatments(token);
  }, []);

  const fetchTreatments = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/patients/treatments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      setTreatments(await res.json());
    } catch (err) {
      toast.error("Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div>
      <button onClick={() => router.push("/patient")} className="flex items-center text-gray-600 hover:text-blue-600 mb-6">
        <ArrowLeft size={18} className="mr-1" /> Retour au tableau de bord
      </button>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2"><Pill className="h-6 w-6 text-green-600" /> Mes traitements</h1>
        {treatments.length === 0 ? <p className="text-gray-500">Aucun traitement en cours.</p> : (
          <div className="space-y-4">
            {treatments.map(t => {
              const start = new Date(t.startDate);
              const end = t.endDate ? new Date(t.endDate) : null;
              const durationDays = end ? Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)) : 'En cours';
              return (
                <div key={t.id} className="border rounded-lg p-4">
                  <p className="font-medium text-gray-800">{t.medication}</p>
                  {t.dosage && <p className="text-sm text-gray-600">Dosage : {t.dosage}</p>}
                  {t.frequency && <p className="text-sm text-gray-600">Fréquence : {t.frequency}</p>}
                  <p className="text-xs text-gray-400 mt-2">
                    Du {start.toLocaleDateString()} {end ? ` au ${end.toLocaleDateString()}` : ' (en cours)'}
                    {end && ` — ${durationDays} jours`}
                  </p>
                  {t.description && <p className="text-sm text-gray-600 mt-1">{t.description}</p>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}