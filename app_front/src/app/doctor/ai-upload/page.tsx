"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Upload } from "lucide-react";
import toast from "react-hot-toast";

export default function AiUploadPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.patientId as string;
  
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadedFileId, setUploadedFileId] = useState<string | null>(null);

  const handleUpload = async () => {
    if (!file) {
      toast.error("Veuillez sélectionner une image");
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("patientId", patientId);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3001/ai/doctor/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Erreur d'upload");
      }
      const data = await res.json();
      setUploadedFileId(data.id);
      toast.success("Image uploadée avec succès");
      
      // Analyser automatiquement après upload
      await analyzeImage(data.id);
    } catch (err: any) {
      toast.error(err.message || "Erreur d'upload");
    } finally {
      setUploading(false);
    }
  };

  const analyzeImage = async (fileId: string) => {
    setAnalyzing(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3001/ai/doctor/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          patientId,
          imageId: fileId,
        }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Erreur d'analyse");
      }
      toast.success("Analyse terminée ! Redirection...");
      router.push(`/doctor/patients/${patientId}/ai/results`);
    } catch (err: any) {
      toast.error(err.message || "Erreur d'analyse");
      // Rediriger quand même pour voir l'historique
      router.push(`/doctor/patients/${patientId}/ai/history`);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div>
      <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-blue-600 mb-6">
        <ArrowLeft size={18} className="mr-1" /> Retour
      </button>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold mb-6">Analyse IA d'image médicale</h1>
        <p className="text-gray-600 mb-4">
          Patient ID: {patientId}
        </p>
        <div className="space-y-4">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full p-2 border rounded"
          />
          <button
            onClick={handleUpload}
            disabled={uploading || analyzing}
            className="flex items-center gap-2 bg-teal-500 text-white px-4 py-2 rounded hover:bg-teal-600 disabled:opacity-50"
          >
            <Upload size={18} />
            {uploading ? "Upload en cours..." : analyzing ? "Analyse en cours..." : "Analyser l'image"}
          </button>
          {uploadedFileId && !analyzing && (
            <p className="text-green-600 text-sm">Image uploadée, analyse en cours...</p>
          )}
        </div>
      </div>
    </div>
  );
}