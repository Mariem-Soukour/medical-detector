"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Brain, Eye } from "lucide-react";
import toast from "react-hot-toast";

interface Analysis {
  id: string;
  hasSkinCancer: boolean;
  cancerType: string;
  confidence: number;
  createdAt: string;
}

export default function AiHistoryPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      const token = localStorage.getItem("token");
      try {
        const res = await fetch(`http://localhost:3001/ai/doctor/history/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setAnalyses(data);
      } catch {
        toast.error("Erreur de chargement");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [id]);

  if (loading) return <div className="text-center py-20">Chargement...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-teal-600 mb-6">
        <ArrowLeft size={18} className="mr-1" /> Retour
      </button>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-2 mb-6">
          <Brain className="w-6 h-6 text-teal-600" />
          <h1 className="text-2xl font-bold">Historique des analyses IA</h1>
        </div>
        {analyses.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Aucune analyse effectuée</p>
        ) : (
          <div className="space-y-4">
            {analyses.map((analysis) => (
              <div key={analysis.id} className="border rounded-lg p-4 hover:shadow-sm transition">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">{new Date(analysis.createdAt).toLocaleString()}</p>
                    <p className={`font-semibold ${analysis.hasSkinCancer ? "text-red-600" : "text-green-600"}`}>
                      {analysis.hasSkinCancer ? "⚠️ Suspicion détectée" : "✅ Normal"}
                    </p>
                    {analysis.cancerType && <p className="text-sm text-gray-600">Type: {analysis.cancerType}</p>}
                    <p className="text-sm text-gray-600">Confiance: {analysis.confidence}%</p>
                  </div>
                  <button
                    onClick={() => router.push(`/doctor/patients/${id}/ai/results/${analysis.id}`)}
                    className="flex items-center gap-1 text-teal-600 hover:text-teal-700"
                  >
                    <Eye size={16} /> Voir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}