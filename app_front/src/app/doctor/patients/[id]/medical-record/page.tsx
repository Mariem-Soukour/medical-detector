"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft, Activity, Pill, FileText, Edit, Trash2, Plus, Save, X, AlertCircle, Eye, Lock, Unlock, Upload, Image, File, Brain
} from "lucide-react";
import toast from "react-hot-toast";

// Types
interface Disease {
  id: string;
  name: string;
  diagnosedAt?: string;
  isChronic: boolean;
  description?: string;
  isVisibleToPatient: boolean;
}

interface Treatment {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  description?: string;
  isVisibleToPatient: boolean;
}

interface Analysis {
  id: string;
  type: string;
  date: string;
  result?: string;
  notes?: string;
  fileUrl?: string;
  isVisibleToPatient: boolean;
}

interface Diagnosis {
  id: string;
  result: string;
  cancerType?: string;
  confidence: number;
  diagnosis?: string;
  createdAt: string;
}

interface MedicalRecord {
  id: string;
  bloodType?: string;
  allergies?: string;
  chronicDiseases?: string;
  currentMedications?: string;
  surgeries?: string;
  familyHistory?: string;
  diseases: Disease[];
  treatments: Treatment[];
  analyses: Analysis[];
}

const BASE_URL = "http://localhost:3001";

// Composants utilitaires corrigés
function SectionCard({ title, icon, action, children }: any) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 w-full overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-lg font-semibold text-gray-700">
          {icon}
          <span>{title}</span>
        </div>
        {action}
      </div>
      <div className="w-full overflow-hidden">
        {children}
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="w-full overflow-hidden mb-2">
      <span className="text-sm text-gray-500 block">{label} :</span>
      <p className="font-medium w-full break-words whitespace-normal text-sm">
        {value || "—"}
      </p>
    </div>
  );
}

function Input({ label, ...props }: any) {
  return (
    <div className="w-full overflow-hidden">
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <input {...props} className="w-full p-2 border rounded-lg text-sm" />
    </div>
  );
}

export default function MedicalRecordPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [loading, setLoading] = useState(true);

  // États pour les modales d'édition
  const [editingGeneral, setEditingGeneral] = useState(false);
  const [generalForm, setGeneralForm] = useState({
    bloodType: "",
    allergies: "",
    chronicDiseases: "",
    currentMedications: "",
    surgeries: "",
    familyHistory: "",
  });

  const [editingDisease, setEditingDisease] = useState<Disease | null>(null);
  const [diseaseForm, setDiseaseForm] = useState<Partial<Disease>>({});

  const [editingTreatment, setEditingTreatment] = useState<Treatment | null>(null);
  const [treatmentForm, setTreatmentForm] = useState<Partial<Treatment>>({});

  const [editingAnalysis, setEditingAnalysis] = useState<Analysis | null>(null);
  const [analysisForm, setAnalysisForm] = useState<Partial<Analysis>>({});

  const [showAddDisease, setShowAddDisease] = useState(false);
  const [showAddTreatment, setShowAddTreatment] = useState(false);
  const [showAddAnalysis, setShowAddAnalysis] = useState(false);

  // États pour l'upload d'analyse
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Image viewer modal
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<Diagnosis | null>(null);

  // Types d'analyses suggérés
  const suggestedTypes = [
    "Analyse sanguine", "Radiographie", "IRM", "Scanner", 
    "Échographie", "Biopsie", "Test COVID-19", "Analyse d'urine",
    "Bilan hormonal", "Electrocardiogramme",
  ];

  // --- LOGIQUE VISIBILITÉ ---
  const toggleVisibility = async (type: 'disease' | 'treatment' | 'analysis', itemId: string, currentStatus: boolean) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${BASE_URL}/doctors/patient/${id}/visibility/${type}/${itemId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isVisible: !currentStatus }),
      });
      if (!res.ok) throw new Error();
      toast.success("Visibilité mise à jour");
      fetchRecord(token!);
    } catch {
      toast.error("Erreur mise à jour");
    }
  };
  
  // Chargement des données
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchRecord(token);
    fetchDiagnoses(token);
  }, [id]);

  const fetchRecord = async (token: string) => {
    try {
      const res = await fetch(`${BASE_URL}/doctors/patient/${id}/medical-record`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setRecord(data);
      setGeneralForm({
        bloodType: data.bloodType || "",
        allergies: data.allergies || "",
        chronicDiseases: data.chronicDiseases || "",
        currentMedications: data.currentMedications || "",
        surgeries: data.surgeries || "",
        familyHistory: data.familyHistory || "",
      });
    } catch {
      toast.error("Erreur chargement dossier médical");
    } finally {
      setLoading(false);
    }
  };

  const fetchDiagnoses = async (token: string) => {
    try {
      const res = await fetch(`${BASE_URL}/doctors/patient/${id}/ai-diagnoses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        let data = await res.json();
        data = data.filter((d: Diagnosis) => 
          d.result && 
          d.result !== "Vérifier 99999" &&
          d.result.length < 100
        );
        setDiagnoses(data);
      }
    } catch (err) {
      console.error("Erreur chargement diagnostics IA", err);
    }
  };

  // --- GÉNÉRAL ---
  const handleSaveGeneral = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${BASE_URL}/doctors/patient/${id}/medical-record`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(generalForm),
      });
      if (!res.ok) throw new Error();
      toast.success("Dossier médical mis à jour");
      setEditingGeneral(false);
      fetchRecord(token!);
    } catch {
      toast.error("Erreur mise à jour");
    }
  };

  // --- MALADIES ---
  const handleSaveDisease = async () => {
    const token = localStorage.getItem("token");
    const url = editingDisease
      ? `${BASE_URL}/medical-record/diseases/${editingDisease.id}`
      : `${BASE_URL}/medical-record/${id}/diseases`;
    const method = editingDisease ? "PATCH" : "POST";
    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(diseaseForm),
      });
      if (!res.ok) throw new Error();
      toast.success(editingDisease ? "Maladie modifiée" : "Maladie ajoutée");
      setEditingDisease(null);
      setShowAddDisease(false);
      setDiseaseForm({});
      fetchRecord(token!);
    } catch {
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  const handleDeleteDisease = async (diseaseId: string) => {
    if (!confirm("Supprimer cette maladie ?")) return;
    const token = localStorage.getItem("token");
    try {
      await fetch(`${BASE_URL}/medical-record/diseases/${diseaseId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Maladie supprimée");
      fetchRecord(token!);
    } catch {
      toast.error("Erreur suppression");
    }
  };

  // --- TRAITEMENTS ---
  const handleSaveTreatment = async () => {
    const token = localStorage.getItem("token");
    const url = editingTreatment
      ? `${BASE_URL}/treatments/${editingTreatment.id}`
      : `${BASE_URL}/doctors/patient/${id}/treatment`;
    const method = editingTreatment ? "PATCH" : "POST";
    const payload = editingTreatment
      ? { ...treatmentForm }
      : { ...treatmentForm, medicalRecordId: record?.id };
    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
      toast.success(editingTreatment ? "Traitement modifié" : "Traitement ajouté");
      setEditingTreatment(null);
      setShowAddTreatment(false);
      setTreatmentForm({});
      fetchRecord(token!);
    } catch {
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  const handleDeleteTreatment = async (treatmentId: string) => {
    if (!confirm("Supprimer ce traitement ?")) return;
    const token = localStorage.getItem("token");
    try {
      await fetch(`${BASE_URL}/treatments/${treatmentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Traitement supprimé");
      fetchRecord(token!);
    } catch {
      toast.error("Erreur suppression");
    }
  };

  // --- ANALYSES ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setUploadFile(selectedFile);
    
    if (selectedFile && selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setUploadPreview(null);
    }
  };

  const getFileIcon = () => {
    if (!uploadFile) return <Upload className="w-8 h-8 text-gray-400" />;
    if (uploadFile.type.startsWith('image/')) return <Image className="w-8 h-8 text-blue-500" />;
    if (uploadFile.type === 'application/pdf') return <FileText className="w-8 h-8 text-red-500" />;
    return <File className="w-8 h-8 text-gray-500" />;
  };

  const getFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const removeUploadFile = () => {
    setUploadFile(null);
    setUploadPreview(null);
    if (editingAnalysis) {
      setAnalysisForm({ ...analysisForm, file: undefined });
    }
  };

  const handleSaveAnalysis = async () => {
    const token = localStorage.getItem("token");
    const url = editingAnalysis
      ? `${BASE_URL}/medical-record/analyses/${editingAnalysis.id}`
      : `${BASE_URL}/medical-record/${id}/analyses`;

    const formData = new FormData();
    formData.append('type', analysisForm.type || '');
    formData.append('date', analysisForm.date || new Date().toISOString().split('T')[0]);
    formData.append('result', analysisForm.result || '');
    formData.append('notes', analysisForm.notes || '');
    
    if (uploadFile) {
      formData.append('file', uploadFile);
    }

    const method = editingAnalysis ? 'PATCH' : 'POST';
    setUploading(true);

    try {
      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Erreur');
      }
      toast.success(editingAnalysis ? "Analyse modifiée" : "Analyse ajoutée");
      setEditingAnalysis(null);
      setShowAddAnalysis(false);
      setAnalysisForm({});
      setUploadFile(null);
      setUploadPreview(null);
      fetchRecord(token!);
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de l'enregistrement");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAnalysis = async (analysisId: string) => {
    if (!confirm("Supprimer cette analyse ?")) return;
    const token = localStorage.getItem("token");
    try {
      await fetch(`${BASE_URL}/medical-record/analyses/${analysisId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Analyse supprimée");
      fetchRecord(token!);
    } catch {
      toast.error("Erreur suppression");
    }
  };

  const getImageUrl = (path: string | undefined) => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    return `${BASE_URL}${path}`;
  };

  if (loading) return <div className="text-center py-10">Chargement...</div>;
  if (!record) return <div className="text-center py-10">Dossier médical introuvable</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* En-tête */}
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-blue-600">
          <ArrowLeft size={20} className="mr-1" /> Retour
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Dossier médical complet</h1>
      </div>

      {/* SECTION INFORMATIONS GÉNÉRALES */}
      <SectionCard
        title="Informations générales"
        icon={<Activity className="w-5 h-5" />}
        action={
          <button onClick={() => setEditingGeneral(!editingGeneral)} className="text-blue-600 hover:text-blue-800">
            <Edit size={18} />
          </button>
        }
      >
        {editingGeneral ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Groupe sanguin" value={generalForm.bloodType} onChange={e => setGeneralForm({...generalForm, bloodType: e.target.value})} />
              <Input label="Allergies" value={generalForm.allergies} onChange={e => setGeneralForm({...generalForm, allergies: e.target.value})} />
              <Input label="Maladies chroniques" value={generalForm.chronicDiseases} onChange={e => setGeneralForm({...generalForm, chronicDiseases: e.target.value})} />
              <Input label="Traitements en cours" value={generalForm.currentMedications} onChange={e => setGeneralForm({...generalForm, currentMedications: e.target.value})} />
              <Input label="Antécédents chirurgicaux" value={generalForm.surgeries} onChange={e => setGeneralForm({...generalForm, surgeries: e.target.value})} />
              <Input label="Antécédents familiaux" value={generalForm.familyHistory} onChange={e => setGeneralForm({...generalForm, familyHistory: e.target.value})} />
            </div>
            <div className="flex gap-2">
              <button onClick={handleSaveGeneral} className="bg-blue-600 text-white px-3 py-1 rounded"><Save size={14} /> Enregistrer</button>
              <button onClick={() => setEditingGeneral(false)} className="bg-gray-200 px-3 py-1 rounded"><X size={14} /> Annuler</button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            <InfoRow label="Groupe sanguin" value={record.bloodType} />
            <InfoRow label="Allergies" value={record.allergies} />
            <InfoRow label="Maladies chroniques" value={record.chronicDiseases} />
            <InfoRow label="Traitements en cours" value={record.currentMedications} />
            <InfoRow label="Antécédents chirurgicaux" value={record.surgeries} />
            <InfoRow label="Antécédents familiaux" value={record.familyHistory} />
          </div>
        )}
      </SectionCard>

      {/* SECTION MALADIES */}
      <SectionCard
        title="Maladies"
        icon={<AlertCircle className="w-5 h-5" />}
        action={
          <button onClick={() => { setShowAddDisease(true); setDiseaseForm({}); }} className="text-green-600 hover:text-green-800">
            <Plus size={18} />
          </button>
        }
      >
        {showAddDisease || editingDisease ? (
          <div className="border rounded-lg p-3 bg-gray-50">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <Input label="Nom" value={diseaseForm.name || ""} onChange={e => setDiseaseForm({...diseaseForm, name: e.target.value})} />
              <Input label="Date de diagnostic" type="date" value={diseaseForm.diagnosedAt?.split('T')[0] || ""} onChange={e => setDiseaseForm({...diseaseForm, diagnosedAt: e.target.value})} />
              <label className="flex items-center gap-2 col-span-2">
                <input type="checkbox" checked={diseaseForm.isChronic || false} onChange={e => setDiseaseForm({...diseaseForm, isChronic: e.target.checked})} />
                <span className="text-sm">Maladie chronique</span>
              </label>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                <textarea 
                  value={diseaseForm.description || ""} 
                  onChange={e => setDiseaseForm({...diseaseForm, description: e.target.value})}
                  className="w-full p-2 border rounded-lg text-sm break-words whitespace-normal"
                  rows={2}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={handleSaveDisease} className="bg-blue-600 text-white px-3 py-1 rounded"><Save size={14} /> Enregistrer</button>
              <button onClick={() => { setEditingDisease(null); setShowAddDisease(false); }} className="bg-gray-200 px-3 py-1 rounded"><X size={14} /> Annuler</button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {record.diseases.length === 0 ? (
              <p className="text-gray-500 text-sm">Aucune maladie enregistrée.</p>
            ) : (
              record.diseases.map(d => (
                <div key={d.id} className="flex justify-between items-start border-b pb-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium break-words">{d.name} {d.isChronic && <span className="text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full ml-2">Chronique</span>}</p>
                    {d.diagnosedAt && <p className="text-xs text-gray-500">Diagnostiqué le {new Date(d.diagnosedAt).toLocaleDateString()}</p>}
                    {d.description && <p className="text-sm text-gray-600 mt-1 break-words whitespace-normal">{d.description}</p>}
                  </div>
                  <div className="flex gap-2 ml-4 flex-shrink-0">
                    <button onClick={() => toggleVisibility('disease', d.id, d.isVisibleToPatient)} className="text-gray-500 hover:text-gray-700">
                      {d.isVisibleToPatient ? <Unlock size={16} /> : <Lock size={16} />}
                    </button>
                    <button onClick={() => { setEditingDisease(d); setDiseaseForm(d); }} className="text-blue-600 hover:text-blue-800">
                      <Edit size={16} />
                    </button>
                    <button onClick={() => handleDeleteDisease(d.id)} className="text-red-600 hover:text-red-800">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </SectionCard>

      {/* SECTION TRAITEMENTS */}
      <SectionCard
        title="Traitements"
        icon={<Pill className="w-5 h-5" />}
        action={
          <button onClick={() => { setShowAddTreatment(true); setTreatmentForm({}); }} className="text-green-600 hover:text-green-800">
            <Plus size={18} />
          </button>
        }
      >
        {showAddTreatment || editingTreatment ? (
          <div className="border rounded-lg p-3 bg-gray-50">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <Input label="Médicament" value={treatmentForm.medication || ""} onChange={e => setTreatmentForm({...treatmentForm, medication: e.target.value})} />
              <Input label="Dosage" value={treatmentForm.dosage || ""} onChange={e => setTreatmentForm({...treatmentForm, dosage: e.target.value})} />
              <Input label="Fréquence" value={treatmentForm.frequency || ""} onChange={e => setTreatmentForm({...treatmentForm, frequency: e.target.value})} />
              <Input label="Date début" type="date" value={treatmentForm.startDate?.split('T')[0] || ""} onChange={e => setTreatmentForm({...treatmentForm, startDate: e.target.value})} />
              <Input label="Date fin" type="date" value={treatmentForm.endDate?.split('T')[0] || ""} onChange={e => setTreatmentForm({...treatmentForm, endDate: e.target.value})} />
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                <textarea 
                  value={treatmentForm.description || ""} 
                  onChange={e => setTreatmentForm({...treatmentForm, description: e.target.value})}
                  className="w-full p-2 border rounded-lg text-sm break-words whitespace-normal"
                  rows={2}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={handleSaveTreatment} className="bg-blue-600 text-white px-3 py-1 rounded"><Save size={14} /> Enregistrer</button>
              <button onClick={() => { setEditingTreatment(null); setShowAddTreatment(false); }} className="bg-gray-200 px-3 py-1 rounded"><X size={14} /> Annuler</button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {record.treatments.length === 0 ? (
              <p className="text-gray-500 text-sm">Aucun traitement enregistré.</p>
            ) : (
              record.treatments.map(t => (
                <div key={t.id} className="flex justify-between items-start border-b pb-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium break-words">{t.medication}</p>
                    <p className="text-sm text-gray-600 break-words">Dosage: {t.dosage} | Fréquence: {t.frequency}</p>
                    <p className="text-xs text-gray-500">
                      Du {new Date(t.startDate).toLocaleDateString()} {t.endDate && `au ${new Date(t.endDate).toLocaleDateString()}`}
                    </p>
                    {t.description && <p className="text-sm text-gray-500 mt-1 break-words whitespace-normal">{t.description}</p>}
                  </div>
                  <div className="flex gap-2 ml-4 flex-shrink-0">
                    <button onClick={() => toggleVisibility('treatment', t.id, t.isVisibleToPatient)} className="text-gray-500 hover:text-gray-700">
                      {t.isVisibleToPatient ? <Unlock size={16} /> : <Lock size={16} />}
                    </button>
                    <button onClick={() => { setEditingTreatment(t); setTreatmentForm(t); }} className="text-blue-600 hover:text-blue-800">
                      <Edit size={16} />
                    </button>
                    <button onClick={() => handleDeleteTreatment(t.id)} className="text-red-600 hover:text-red-800">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </SectionCard>

      {/* SECTION ANALYSES */}
      <SectionCard
        title="Analyses"
        icon={<FileText className="w-5 h-5" />}
        action={
          <button onClick={() => { setShowAddAnalysis(true); setAnalysisForm({}); setUploadFile(null); setUploadPreview(null); }} className="text-green-600 hover:text-green-800">
            <Plus size={18} />
          </button>
        }
      >
        {(showAddAnalysis || editingAnalysis) && (
          <div className="border rounded-lg p-4 bg-gray-50 mb-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold">{editingAnalysis ? "Modifier l'analyse" : "Nouvelle analyse"}</h3>
              <button onClick={() => { setShowAddAnalysis(false); setEditingAnalysis(null); setAnalysisForm({}); setUploadFile(null); setUploadPreview(null); }} className="text-gray-500 hover:text-gray-700">
                <X size={18} />
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Type d'analyse *</label>
                <input
                  type="text"
                  value={analysisForm.type || ""}
                  onChange={e => setAnalysisForm({...analysisForm, type: e.target.value})}
                  className="w-full p-2 border rounded-lg text-sm"
                  placeholder="Ex: Analyse sanguine, Radiographie..."
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {suggestedTypes.map((suggested) => (
                    <button
                      key={suggested}
                      type="button"
                      onClick={() => setAnalysisForm({...analysisForm, type: suggested})}
                      className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 px-2 py-0.5 rounded-full"
                    >
                      {suggested}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                <input
                  type="date"
                  value={analysisForm.date?.split('T')[0] || new Date().toISOString().split('T')[0]}
                  onChange={e => setAnalysisForm({...analysisForm, date: e.target.value})}
                  className="w-full p-2 border rounded-lg text-sm"
                />
              </div>
              
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Résultat</label>
                <textarea
                  value={analysisForm.result || ""}
                  onChange={e => setAnalysisForm({...analysisForm, result: e.target.value})}
                  className="w-full p-2 border rounded-lg text-sm break-words whitespace-normal"
                  rows={2}
                  placeholder="Ex: Résultats normaux, Valeurs anormales..."
                />
              </div>
              
              {!editingAnalysis && (
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Fichier</label>
                  {!uploadFile ? (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition cursor-pointer"
                         onClick={() => document.getElementById('analysis-file-input')?.click()}>
                      <input
                        id="analysis-file-input"
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,image/*,application/pdf"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Cliquez pour choisir un fichier</p>
                      <p className="text-xs text-gray-400">PDF, PNG, JPG, JPEG (Max 10 MB)</p>
                    </div>
                  ) : (
                    <div className="border rounded-lg p-3 bg-white">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getFileIcon()}
                          <div>
                            <p className="font-medium text-gray-800 text-sm break-all">{uploadFile.name}</p>
                            <p className="text-xs text-gray-500">{getFileSize(uploadFile.size)}</p>
                          </div>
                        </div>
                        <button type="button" onClick={removeUploadFile} className="text-red-500 hover:text-red-700">
                          <X size={18} />
                        </button>
                      </div>
                      {uploadPreview && (
                        <div className="mt-2">
                          <img src={uploadPreview} alt="Prévisualisation" className="max-h-24 rounded-lg object-contain" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
              
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                <textarea
                  value={analysisForm.notes || ""}
                  onChange={e => setAnalysisForm({...analysisForm, notes: e.target.value})}
                  className="w-full p-2 border rounded-lg text-sm break-words whitespace-normal"
                  rows={2}
                  placeholder="Informations complémentaires..."
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-2">
              <button onClick={() => { setShowAddAnalysis(false); setEditingAnalysis(null); setAnalysisForm({}); setUploadFile(null); }} className="px-3 py-1 border rounded-lg text-sm hover:bg-gray-100">
                Annuler
              </button>
              <button onClick={handleSaveAnalysis} disabled={uploading || (!editingAnalysis && !uploadFile) || !analysisForm.type} className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 disabled:opacity-50">
                {uploading ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={14} />}
                {editingAnalysis ? "Enregistrer" : "Ajouter"}
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {record.analyses.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucune analyse enregistrée.</p>
          ) : (
            record.analyses.map(a => (
              <div key={a.id} className="flex justify-between items-start border-b pb-2">
                <div className="flex-1 min-w-0">
                  <p className="font-medium break-words">{a.type}</p>
                  <p className="text-xs text-gray-500">{new Date(a.date).toLocaleDateString()}</p>
                  {a.result && <p className="text-sm mt-1 break-words whitespace-normal">Résultat: {a.result}</p>}
                  {a.notes && <p className="text-sm text-gray-600 mt-1 break-words whitespace-normal">Notes: {a.notes}</p>}
                </div>
                <div className="flex gap-2 ml-4 flex-shrink-0">
                  {a.fileUrl && (
                    <button
                      onClick={() => setSelectedImage(getImageUrl(a.fileUrl))}
                      className="text-blue-600 hover:text-blue-800"
                      title="Voir le fichier"
                    >
                      <Eye size={16} />
                    </button>
                  )}
                  <button onClick={() => toggleVisibility('analysis', a.id, a.isVisibleToPatient)} className="text-gray-500 hover:text-gray-700">
                    {a.isVisibleToPatient ? <Unlock size={16} /> : <Lock size={16} />}
                  </button>
                  <button onClick={() => { setEditingAnalysis(a); setAnalysisForm(a); setShowAddAnalysis(true); setUploadFile(null); }} className="text-blue-600 hover:text-blue-800">
                    <Edit size={16} />
                  </button>
                  <button onClick={() => handleDeleteAnalysis(a.id)} className="text-red-600 hover:text-red-800">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </SectionCard>

      {/* SECTION DIAGNOSTICS IA - BARRE COURTE */}
      <SectionCard
        title="Diagnostics IA"
        icon={<Brain className="w-5 h-5" />}
        action={null}
      >
        {diagnoses.length === 0 ? (
          <p className="text-gray-500 text-sm">Aucun diagnostic IA enregistré.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {diagnoses.map((diag) => (
              <div 
                key={diag.id} 
                className={`border rounded-lg p-3 transition-all hover:shadow-md cursor-pointer overflow-hidden ${
                  diag.result === "Anomalie suspecte détectée" 
                    ? "bg-red-50 border-red-200 hover:bg-red-100" 
                    : "bg-green-50 border-green-200 hover:bg-green-100"
                }`}
                onClick={() => setSelectedDiagnosis(diag)}
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${diag.result === "Anomalie suspecte détectée" ? "bg-red-500" : "bg-green-500"}`} />
                      <p className="text-xs text-gray-500">
                        {new Date(diag.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p className={`font-semibold text-sm break-words ${diag.result === "Anomalie suspecte détectée" ? "text-red-700" : "text-green-700"}`}>
                      {diag.result}
                    </p>
                    {diag.cancerType && (
                      <p className="text-xs text-gray-500 mt-1 break-words">
                        Type suspecté: <span className="font-medium">{diag.cancerType}</span>
                      </p>
                    )}
                    {/* Barre de confiance courte */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-20 bg-gray-200 rounded-full h-1.5 flex-shrink-0">
                        <div 
                          className={`h-1.5 rounded-full ${diag.result === "Anomalie suspecte détectée" ? "bg-red-500" : "bg-green-500"}`}
                          style={{ width: `${Math.min(diag.confidence * 100, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 flex-shrink-0">{Math.round(diag.confidence * 100)}%</span>
                    </div>
                  </div>
                  <button 
                    className="text-purple-500 hover:text-purple-700 flex-shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDiagnosis(diag);
                    }}
                  >
                    <Eye size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* MODAL IMAGE */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] bg-white rounded-xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              className="absolute top-4 right-4 bg-gray-800/80 text-white p-2 rounded-full hover:bg-gray-700 z-10"
              onClick={() => setSelectedImage(null)}
            >
              <X size={24} />
            </button>
            <img
              src={selectedImage}
              alt="Analyse médicale"
              className="w-full h-auto max-h-[85vh] object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/placeholder-image.png";
              }}
            />
          </div>
        </div>
      )}

      {/* MODAL DIAGNOSTIC IA */}
      {selectedDiagnosis && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setSelectedDiagnosis(null)}
        >
          <div className="relative max-w-lg max-h-[90vh] bg-white rounded-xl overflow-hidden shadow-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-600" />
                Détails du diagnostic IA
              </h2>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setSelectedDiagnosis(null)}
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-4 space-y-4 overflow-y-auto max-h-[70vh]">
              <div className="bg-purple-50 p-3 rounded-lg">
                <p className="font-semibold mb-1">Date :</p>
                <p className="text-purple-700 break-words">{new Date(selectedDiagnosis.createdAt).toLocaleString()}</p>
              </div>
              
              <div className={`p-3 rounded-lg ${selectedDiagnosis.result === "Anomalie suspecte détectée" ? "bg-red-50 border border-red-200" : "bg-green-50 border border-green-200"}`}>
                <p className="font-semibold mb-1">Résultat :</p>
                <p className={`break-words whitespace-normal ${selectedDiagnosis.result === "Anomalie suspecte détectée" ? "text-red-700" : "text-green-700"}`}>
                  {selectedDiagnosis.result}
                </p>
              </div>

              {selectedDiagnosis.cancerType && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="font-semibold mb-1">Type suspecté :</p>
                  <p className="text-blue-700 break-words">{selectedDiagnosis.cancerType}</p>
                </div>
              )}

              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <p className="font-semibold text-sm">Niveau de confiance :</p>
                  <span className="text-xs font-bold text-gray-700 bg-white px-2 py-1 rounded border">
                    {Math.round(selectedDiagnosis.confidence * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${selectedDiagnosis.result === "Anomalie suspecte détectée" ? "bg-red-600" : "bg-green-600"}`}
                    style={{ width: `${Math.min(selectedDiagnosis.confidence * 100, 100)}%` }}
                  />
                </div>
              </div>

              {selectedDiagnosis.diagnosis && (
                <div className="bg-purple-50 p-3 rounded-lg">
                  <p className="font-semibold mb-1">Diagnostic détaillé :</p>
                  <p className="text-purple-700 text-sm leading-relaxed break-words whitespace-pre-wrap">
                    {selectedDiagnosis.diagnosis}
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 border-t flex justify-end">
              <button
                onClick={() => setSelectedDiagnosis(null)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}