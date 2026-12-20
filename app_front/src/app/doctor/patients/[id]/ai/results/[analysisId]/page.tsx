"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Brain, AlertCircle, CheckCircle, Download } from "lucide-react";
import toast from "react-hot-toast";

interface Analysis {
  id: string;
  hasSkinCancer: boolean;
  cancerType: string;
  confidence: number;
  llmDiagnosis: string;
  createdAt: string;
  imageUrl: string;
  metadata?: {
    riskLevel?: string;
    labelCode?: string;
  };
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
      try {
        const res = await fetch(`http://localhost:3001/ai/doctor/history/${patientId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        const found = data.find((a: any) => a.id === analysisId);
        setAnalysis(found || null);
      } catch {
        toast.error("Erreur de chargement");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, [patientId, analysisId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div className="text-center py-20">Chargement du rapport...</div>;
  if (!analysis) return <div className="text-center py-20">Analyse introuvable</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-teal-600 mb-6">
        <ArrowLeft size={18} className="mr-1" /> Retour
      </button>
      
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-teal-600" />
            <h1 className="text-2xl font-bold">Rapport d'analyse IA</h1>
          </div>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 text-gray-500 hover:text-teal-600"
          >
            <Download size={18} /> Imprimer
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Informations</h3>
            <p className="text-gray-600">Date: {new Date(analysis.createdAt).toLocaleString()}</p>
            <p className="text-gray-600">Patient ID: {patientId}</p>
            {analysis.metadata?.riskLevel && (
              <p className="text-gray-600">Niveau de risque: <span className={`font-bold ${
                analysis.metadata.riskLevel === 'High' ? 'text-red-600' : 
                analysis.metadata.riskLevel === 'Moderate' ? 'text-orange-600' : 'text-green-600'
              }`}>{analysis.metadata.riskLevel}</span></p>
            )}
          </div>
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Résultat</h3>
            <div className={`flex items-center gap-2 p-3 rounded-lg ${analysis.hasSkinCancer ? "bg-red-50" : "bg-green-50"}`}>
              {analysis.hasSkinCancer ? (
                <AlertCircle className="text-red-600" />
              ) : (
                <CheckCircle className="text-green-600" />
              )}
              <span className={`font-bold ${analysis.hasSkinCancer ? "text-red-700" : "text-green-700"}`}>
                {analysis.hasSkinCancer ? "⚠️ Suspicion de lésion cancéreuse" : "✅ Aucune suspicion de cancer"}
              </span>
            </div>
            {analysis.cancerType && (
              <p className="mt-2 text-gray-600">Type suspecté: <strong>{analysis.cancerType}</strong></p>
            )}
            <p className="text-gray-600">Confiance: <strong>{analysis.confidence}%</strong></p>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="font-semibold text-gray-700 mb-2">Rapport détaillé</h3>
          <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap border max-h-96 overflow-y-auto">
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