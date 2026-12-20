"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Brain, Upload } from "lucide-react";
import toast from "react-hot-toast";

export default function AiUploadPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error("Veuillez sélectionner une image");
      return;
    }
    setUploading(true);
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("patientId", id);

    try {
      // Étape 1: Upload de l'image
      const uploadRes = await fetch("http://localhost:3001/ai/doctor/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      
      if (!uploadRes.ok) {
        try {
          const errorData = await uploadRes.json();
          throw new Error(errorData.message || "Erreur d'upload");
        } catch (e: any) {
          throw new Error(e.message || "Erreur d'upload");
        }
      }
      
      const uploadData = await uploadRes.json();
      toast.success("Image téléversée avec succès");

      // Étape 2: Analyse de l'image
      const analyzeRes = await fetch("http://localhost:3001/ai/doctor/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          patientId: id,
          imageId: uploadData.id,
        }),
      });
      
      if (!analyzeRes.ok) {
        try {
          const errorData = await analyzeRes.json();
          throw new Error(errorData.message || "Erreur d'analyse");
        } catch (e: any) {
          throw new Error(e.message || "Erreur d'analyse");
        }
      }
      
      const analysisData = await analyzeRes.json();
      toast.success("Analyse terminée avec succès");
      
      // Rediriger vers la page des résultats
      router.push(`/doctor/patients/${id}/ai/results/${analysisData.id}`);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Erreur lors du processus");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-teal-600 mb-6">
        <ArrowLeft size={18} className="mr-1" /> Retour
      </button>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-2 mb-6">
          <Brain className="w-6 h-6 text-teal-600" />
          <h1 className="text-2xl font-bold">Analyse IA d'image médicale</h1>
        </div>
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Sélectionner une image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full p-2 border rounded-lg"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Formats acceptés : JPEG, PNG, WEBP</p>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={uploading}
              className="flex items-center gap-2 bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700 disabled:opacity-50 transition"
            >
              <Upload size={18} />
              {uploading ? "Analyse en cours..." : "Lancer l'analyse"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}