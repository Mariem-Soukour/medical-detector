"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Brain, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface Analysis {
  id: string;
  hasSkinCancer: boolean;
  cancerType: string;
  confidence: number;
  llmDiagnosis: string;
  createdAt: string;
  imageUrl: string;
}

export default function AiResultPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.id as string;
  const analysisId = params.analysisId as string;
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalysis = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      try {
        // Appel direct à l'API backend pour récupérer l'analyse par son ID
        const res = await fetch(`http://localhost:3001/ai/doctor/analysis/${analysisId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          if (res.status === 404) {
            toast.error("Analyse non trouvée");
            router.push(`/doctor/patients/${patientId}/ai/history`);
          } else {
            throw new Error(`HTTP ${res.status}`);
          }
          return;
        }

        const data = await res.json();
        setAnalysis(data);
      } catch (err) {
        console.error("Fetch error:", err);
        toast.error("Erreur de chargement des résultats");
      } finally {
        setLoading(false);
      }
    };

    if (analysisId && patientId) {
      fetchAnalysis();
    }
  }, [analysisId, patientId, router]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Analyse introuvable</p>
        <button
          onClick={() => router.push(`/doctor/patients/${patientId}/ai/upload`)}
          className="mt-4 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
        >
          Nouvelle analyse
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => router.back()}
        className="flex items-center text-gray-600 hover:text-teal-600 mb-6"
      >
        <ArrowLeft size={18} className="mr-1" /> Retour
      </button>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-2 mb-6">
          <Brain className="w-6 h-6 text-teal-600" />
          <h1 className="text-2xl font-bold">Résultat de l'analyse IA</h1>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Informations</h3>
            <p className="text-gray-600">
              Date: {new Date(analysis.createdAt).toLocaleString()}
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Diagnostic</h3>
            <div
              className={`flex items-center gap-2 p-3 rounded-lg ${
                analysis.hasSkinCancer ? "bg-red-50" : "bg-green-50"
              }`}
            >
              {analysis.hasSkinCancer ? (
                <AlertCircle className="text-red-600" />
              ) : (
                <CheckCircle className="text-green-600" />
              )}
              <span
                className={`font-bold ${
                  analysis.hasSkinCancer ? "text-red-700" : "text-green-700"
                }`}
              >
                {analysis.hasSkinCancer
                  ? "Suspicion de lésion cancéreuse"
                  : "Pas de suspicion de cancer"}
              </span>
            </div>
            {analysis.cancerType && (
              <p className="mt-2 text-gray-600">
                Type suspecté: <strong>{analysis.cancerType}</strong>
              </p>
            )}
            <p className="text-gray-600">
              Confiance: <strong>{analysis.confidence}%</strong>
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="font-semibold text-gray-700 mb-2">Rapport détaillé</h3>
          <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap border">
            {analysis.llmDiagnosis}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => router.push(`/doctor/patients/${patientId}/ai/history`)}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition"
          >
            Voir l'historique
          </button>
          <button
            onClick={() => router.push(`/doctor/patients/${patientId}/ai/upload`)}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition"
          >
            Nouvelle analyse
          </button>
        </div>
      </div>
    </div>
  );
}