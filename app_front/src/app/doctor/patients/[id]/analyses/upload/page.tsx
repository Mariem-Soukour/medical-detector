"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  ArrowLeft, Upload, FileText, Image, File, X, Loader2, 
  Eye, Lock, Unlock, Edit, Trash2, Plus, Save 
} from "lucide-react";
import toast from "react-hot-toast";

interface Analysis {
  id: string;
  type: string;
  date: string;
  result?: string;
  notes?: string;
  fileUrl?: string;
  isVisibleToPatient: boolean;
}

const BASE_URL = "http://localhost:3001";

export default function UploadAnalysisPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState("");
  const [result, setResult] = useState("");
  const [notes, setNotes] = useState("");
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  
  const [editingAnalysis, setEditingAnalysis] = useState<Analysis | null>(null);
  const [analysisForm, setAnalysisForm] = useState<Partial<Analysis>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const suggestedTypes = [
    "Analyse sanguine", "Radiographie", "IRM", "Scanner", 
    "Échographie", "Biopsie", "Analyse d'urine", "Bilan hormonal"
  ];

  const fetchAnalyses = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${BASE_URL}/doctors/patient/${id}/medical-record`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setAnalyses(data.analyses || []);
    } catch (err) {
      toast.error("Erreur de chargement des analyses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchAnalyses();
  }, [id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    if (selectedFile && selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }
  };

  const getImageUrl = (path: string | undefined) => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    return `${BASE_URL}${path}`;
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && !preview) { toast.error("Veuillez sélectionner un fichier"); return; }
    if (!type) { toast.error("Veuillez saisir le type d'analyse"); return; }
    
    setUploading(true);
    const token = localStorage.getItem("token");
    const formData = new FormData();
    if (file) formData.append("file", file);
    formData.append("patientId", id);
    formData.append("type", type);
    if (result) formData.append("result", result);
    if (notes) formData.append("notes", notes);

    try {
      const res = await fetch("http://localhost:3001/doctors/analysis/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error();
      toast.success("Analyse ajoutée avec succès");
      setType("");
      setResult("");
      setNotes("");
      setFile(null);
      setPreview(null);
      setShowAddForm(false);
      fetchAnalyses();
    } catch {
      toast.error("Erreur lors de l'ajout");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveAnalysis = async () => {
    if (!editingAnalysis) return;
    const token = localStorage.getItem("token");
    const url = `${BASE_URL}/medical-record/analyses/${editingAnalysis.id}`;
    
    try {
      const res = await fetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: analysisForm.type,
          result: analysisForm.result,
          notes: analysisForm.notes,
          date: analysisForm.date,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Analyse modifiée");
      setEditingAnalysis(null);
      setAnalysisForm({});
      fetchAnalyses();
    } catch {
      toast.error("Erreur lors de la modification");
    }
  };

  const handleDeleteAnalysis = async (analysisId: string) => {
    if (!confirm("Supprimer cette analyse définitivement ?")) return;
    const token = localStorage.getItem("token");
    try {
      await fetch(`${BASE_URL}/medical-record/analyses/${analysisId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Analyse supprimée");
      fetchAnalyses();
    } catch {
      toast.error("Erreur suppression");
    }
  };

  const toggleVisibility = async (analysisId: string, currentStatus: boolean) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${BASE_URL}/doctors/patient/${id}/visibility/analysis/${analysisId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isVisible: !currentStatus }),
      });
      if (!res.ok) throw new Error();
      toast.success("Visibilité mise à jour");
      fetchAnalyses();
    } catch {
      toast.error("Erreur mise à jour");
    }
  };

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-blue-600">
          <ArrowLeft size={20} className="mr-1" /> Retour
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Gestion des analyses médicales</h1>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-lg font-semibold text-gray-700">
            <FileText className="w-5 h-5" />
            <span>Analyses existantes</span>
          </div>
          <button onClick={() => setShowAddForm(!showAddForm)} className="text-green-600 hover:text-green-800 flex items-center gap-1">
            <Plus size={18} /> Nouvelle analyse
          </button>
        </div>

        {analyses.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">Aucune analyse enregistrée.</p>
        ) : (
          <div className="space-y-2">
            {analyses.map((a) => (
              <div key={a.id} className="flex justify-between items-start border-b pb-2">
                <div className="flex-1">
                  <p className="font-medium">{a.type}</p>
                  <p className="text-xs text-gray-500">{new Date(a.date).toLocaleDateString()}</p>
                  {a.result && <p className="text-sm mt-1">Résultat: {a.result}</p>}
                  {a.notes && <p className="text-sm text-gray-600 mt-1">Notes: {a.notes}</p>}
                </div>
                <div className="flex gap-2 ml-4">
                  {a.fileUrl && (
                    <button onClick={() => setSelectedImage(getImageUrl(a.fileUrl))} className="text-blue-600 hover:text-blue-800" title="Voir le fichier">
                      <Eye size={16} />
                    </button>
                  )}
                  <button onClick={() => toggleVisibility(a.id, a.isVisibleToPatient)} className="text-gray-500 hover:text-gray-700" title={a.isVisibleToPatient ? "Masquer au patient" : "Rendre visible au patient"}>
                    {a.isVisibleToPatient ? <Unlock size={16} /> : <Lock size={16} />}
                  </button>
                  <button onClick={() => { setEditingAnalysis(a); setAnalysisForm(a); }} className="text-blue-600 hover:text-blue-800" title="Modifier">
                    <Edit size={16} />
                  </button>
                  <button onClick={() => handleDeleteAnalysis(a.id)} className="text-red-600 hover:text-red-800" title="Supprimer">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {(showAddForm || editingAnalysis) && (
        <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-blue-300">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              {editingAnalysis ? "Modifier l'analyse" : "Nouvelle analyse"}
            </h2>
            <button onClick={() => { setShowAddForm(false); setEditingAnalysis(null); setAnalysisForm({}); setFile(null); setPreview(null); setType(""); setResult(""); setNotes(""); }} className="text-gray-500 hover:text-gray-700">
              <X size={20} />
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type d'analyse *</label>
              <input type="text" value={editingAnalysis ? analysisForm.type || "" : type} onChange={(e) => editingAnalysis ? setAnalysisForm({...analysisForm, type: e.target.value}) : setType(e.target.value)} className="w-full p-2 border rounded-lg" placeholder="Ex: Analyse sanguine, Radiographie..." required />
              <div className="mt-2 flex flex-wrap gap-2">
                {suggestedTypes.map((suggested) => (
                  <button key={suggested} type="button" onClick={() => editingAnalysis ? setAnalysisForm({...analysisForm, type: suggested}) : setType(suggested)} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded-full">
                    {suggested}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input type="date" value={editingAnalysis ? (analysisForm.date?.split('T')[0] || "") : new Date().toISOString().split('T')[0]} onChange={(e) => editingAnalysis ? setAnalysisForm({...analysisForm, date: e.target.value}) : null} className="w-full p-2 border rounded-lg" disabled={!editingAnalysis} />
              {!editingAnalysis && <p className="text-xs text-gray-400 mt-1">La date d'aujourd'hui sera utilisée</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Résultat (optionnel)</label>
              <textarea value={editingAnalysis ? analysisForm.result || "" : result} onChange={(e) => editingAnalysis ? setAnalysisForm({...analysisForm, result: e.target.value}) : setResult(e.target.value)} className="w-full p-2 border rounded-lg" rows={2} placeholder="Ex: Résultats normaux, Valeurs anormales, etc." />
            </div>

            {!editingAnalysis && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fichier *</label>
                {!file ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition cursor-pointer" onClick={() => document.getElementById('file-input')?.click()}>
                    <input id="file-input" type="file" accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,image/*,application/pdf" onChange={handleFileChange} className="hidden" />
                    <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Cliquez ou glissez un fichier ici</p>
                    <p className="text-xs text-gray-400 mt-1">PDF, PNG, JPG, JPEG, GIF, WEBP (Max 10 MB)</p>
                  </div>
                ) : (
                  <div className="border rounded-lg p-3 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {file.type.startsWith('image/') ? <Image className="w-8 h-8 text-blue-500" /> : <FileText className="w-8 h-8 text-red-500" />}
                        <div>
                          <p className="font-medium text-gray-800 break-all">{file.name}</p>
                          <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                      </div>
                      <button type="button" onClick={() => setFile(null)} className="text-red-500 hover:text-red-700"><X size={20} /></button>
                    </div>
                    {preview && <div className="mt-2"><img src={preview} alt="Prévisualisation" className="max-h-24 rounded-lg object-contain" /></div>}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optionnel)</label>
              <textarea value={editingAnalysis ? analysisForm.notes || "" : notes} onChange={(e) => editingAnalysis ? setAnalysisForm({...analysisForm, notes: e.target.value}) : setNotes(e.target.value)} className="w-full p-2 border rounded-lg" rows={3} placeholder="Informations complémentaires sur cette analyse..." />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => { setShowAddForm(false); setEditingAnalysis(null); setAnalysisForm({}); setFile(null); setPreview(null); setType(""); setResult(""); setNotes(""); }} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Annuler</button>
              <button onClick={editingAnalysis ? handleSaveAnalysis : handleUpload} disabled={uploading || (!editingAnalysis && !file) || (editingAnalysis && !analysisForm.type)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={16} />}
                {editingAnalysis ? "Enregistrer les modifications" : "Téléverser l'analyse"}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setSelectedImage(null)}>
          <div className="relative max-w-4xl max-h-[90vh] bg-white rounded-xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button className="absolute top-4 right-4 bg-gray-800/80 text-white p-2 rounded-full hover:bg-gray-700 z-10" onClick={() => setSelectedImage(null)}><X size={24} /></button>
            <img src={selectedImage} alt="Analyse médicale" className="w-full h-auto max-h-[85vh] object-contain" onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder-image.png"; }} />
          </div>
        </div>
      )}
    </div>
  );
}