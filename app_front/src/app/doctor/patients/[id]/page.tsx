"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Activity,
  Pill,
  FileText,
  Brain,
  Edit,
  Plus,
  ChevronRight,
  CheckCircle,
  XCircle,
  Flag,
  Heart,
  Briefcase,
  Wine,
  Cigarette,
  Unlock,
  Lock,
  Trash2,
  Eye,
  X,
  Upload,
  Image as ImageIcon,
} from "lucide-react";
import toast from "react-hot-toast";

// Types
interface PatientInfo {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  dateOfBirth?: string;
  gender?: string;
  origin?: string;
  maritalStatus?: string;
  occupation?: string;
  activity?: string;
  alcohol?: string;
  smoker?: string;
}

interface MedicalRecord {
  id: string;
  bloodType?: string;
  allergies?: string;
  chronicDiseases?: string;
  currentMedications?: string;
  surgeries?: string;
  familyHistory?: string;
  diseases?: any[];
  treatments?: any[];
  analyses?: any[];
}

interface Visit {
  id: string;
  date: string;
  diagnosis?: string;
  treatment?: string;
  notes?: string;
}

interface Appointment {
  id: string;
  date: string;
  reason?: string;
  status: string;
}

interface AiPrediction {
  id: string;
  createdAt: string;
  hasSkinCancer: boolean;
  cancerType?: string;
  confidence: number;
  llmDiagnosis?: string;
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

const BASE_URL = "http://localhost:3001";

export default function PatientDashboardPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState<PatientInfo | null>(null);
  const [medicalRecord, setMedicalRecord] = useState<MedicalRecord | null>(null);
  const [treatments, setTreatments] = useState<any[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [aiPredictions, setAiPredictions] = useState<AiPrediction[]>([]);
  
  // États pour le modal d'ajout d'analyse
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [analysisType, setAnalysisType] = useState("");
  const [analysisResult, setAnalysisResult] = useState("");
  const [analysisNotes, setAnalysisNotes] = useState("");
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  
  // État pour le modal IA
  const [selectedPrediction, setSelectedPrediction] = useState<AiPrediction | null>(null);

  const suggestedTypes = [
    "Analyse sanguine", "Radiographie", "IRM", "Scanner", 
    "Échographie", "Biopsie", "Analyse d'urine", "Bilan hormonal"
  ];

  const fetchAllData = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const [infoRes, medicalRes, historyRes, aiRes] = await Promise.all([
        fetch(`${BASE_URL}/doctors/patient/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${BASE_URL}/doctors/patient/${id}/medical-record`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${BASE_URL}/doctors/patient/${id}/history`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${BASE_URL}/doctors/patient/${id}/ai-predictions`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (!infoRes.ok) throw new Error("Erreur chargement informations patient");
      const patientData = await infoRes.json();
      setPatient(patientData);

      if (medicalRes.ok) {
        const medicalData = await medicalRes.json();
        setMedicalRecord(medicalData);
        setTreatments(medicalData.treatments || []);
        setAnalyses(medicalData.analyses || []);
      }

      if (historyRes.ok) {
        const historyData = await historyRes.json();
        setVisits(historyData.visits || []);
        setAppointments(historyData.appointments || []);
      }

      if (aiRes.ok) {
        const aiData = await aiRes.json();
        setAiPredictions(aiData);
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur de chargement des données patient");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [id]);

  const handleUpdateAppointmentStatus = async (appointmentId: string, status: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${BASE_URL}/appointments/${appointmentId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Rendez-vous ${status === "CONFIRMED" ? "confirmé" : "annulé"}`);
      fetchAllData();
    } catch {
      toast.error("Erreur mise à jour");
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
      fetchAllData();
    } catch {
      toast.error("Erreur mise à jour");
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
      fetchAllData();
    } catch {
      toast.error("Erreur suppression");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setUploadFile(selectedFile);
    if (selectedFile && selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }
  };

  const handleAddAnalysis = async () => {
    if (!uploadFile) {
      toast.error("Veuillez sélectionner un fichier");
      return;
    }
    if (!analysisType) {
      toast.error("Veuillez saisir le type d'analyse");
      return;
    }
    
    setUploading(true);
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("file", uploadFile);
    formData.append("patientId", id);
    formData.append("type", analysisType);
    if (analysisResult) formData.append("result", analysisResult);
    if (analysisNotes) formData.append("notes", analysisNotes);

    try {
      const res = await fetch(`${BASE_URL}/doctors/analysis/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error();
      toast.success("Analyse ajoutée avec succès");
      setShowAnalysisModal(false);
      setUploadFile(null);
      setAnalysisType("");
      setAnalysisResult("");
      setAnalysisNotes("");
      setPreview(null);
      fetchAllData();
    } catch {
      toast.error("Erreur lors de l'ajout");
    } finally {
      setUploading(false);
    }
  };

  const openAnalysisFile = (fileUrl: string) => {
    if (!fileUrl) return;
    const fileName = fileUrl.split('/').pop();
    const fullUrl = `${BASE_URL}/files/analysis/${encodeURIComponent(fileName)}`;
    console.log("Opening file:", fullUrl);
    window.open(fullUrl, '_blank');
  };

  const addAIDiagnosisToMedicalRecord = async (prediction: AiPrediction) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${BASE_URL}/doctors/patient/${id}/ai-diagnosis/${prediction.id}/add-to-record`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Erreur lors de l'ajout");
      }
      
      toast.success("Diagnostic ajouté au dossier médical avec succès");
      setSelectedPrediction(null);
      
      // Rafraîchir les analyses
      const medicalRes = await fetch(`${BASE_URL}/doctors/patient/${id}/medical-record`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (medicalRes.ok) {
        const medicalData = await medicalRes.json();
        setAnalyses(medicalData.analyses || []);
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Erreur lors de l'ajout au dossier");
    }
  };

  if (loading) return <div className="text-center py-10">Chargement du dossier patient...</div>;
  if (!patient) return <div className="text-center py-10">Patient introuvable</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-blue-600">
          <ArrowLeft size={20} className="mr-1" /> Retour
        </button>
        <h1 className="text-2xl font-bold text-gray-800">
          Dossier de {patient.firstName} {patient.lastName}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Widget Informations personnelles */}
        <WidgetCard
          title="Informations personnelles"
          icon={<User className="w-5 h-5" />}
          actions={
            <Link href={`/doctor/patients/${id}/edit`} className="text-blue-600 hover:text-blue-800">
              <Edit size={18} />
            </Link>
          }
        >
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <InfoRow label="Email" value={patient.email} icon={<Mail size={14} />} />
            <InfoRow label="Téléphone" value={patient.phone} icon={<Phone size={14} />} />
            <InfoRow label="Adresse" value={patient.address} icon={<MapPin size={14} />} />
            <InfoRow
              label="Date de naissance"
              value={patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : null}
              icon={<Calendar size={14} />}
            />
            <InfoRow label="Genre" value={patient.gender} />
            <InfoRow label="Origine géographique" value={patient.origin} icon={<Flag size={14} />} />
            <InfoRow label="État civil" value={patient.maritalStatus} icon={<Heart size={14} />} />
            <InfoRow label="Profession" value={patient.occupation} icon={<Briefcase size={14} />} />
            <InfoRow label="Activité" value={patient.activity} />
            <InfoRow label="Consommation d'alcool" value={patient.alcohol} icon={<Wine size={14} />} />
            <InfoRow label="Fumeur" value={patient.smoker} icon={<Cigarette size={14} />} />
          </div>
        </WidgetCard>

        {/* Widget Dossier médical */}
        <Link href={`/doctor/patients/${id}/medical-record`} className="block">
          <WidgetCard
            title="Dossier médical"
            icon={<Activity className="w-5 h-5" />}
            actions={null}
          >
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <InfoRow label="Groupe sanguin" value={medicalRecord?.bloodType} />
              <InfoRow label="Allergies" value={medicalRecord?.allergies || "Aucune"} />
              <InfoRow label="Maladies chroniques" value={medicalRecord?.chronicDiseases || "Aucune"} />
              <InfoRow label="Traitements en cours" value={medicalRecord?.currentMedications || "Aucun"} />
              <InfoRow label="Antécédents chirurgicaux" value={medicalRecord?.surgeries} />
              <InfoRow label="Antécédents familiaux" value={medicalRecord?.familyHistory} />
            </div>
          </WidgetCard>
        </Link>

        {/* Widget Traitements */}
        <WidgetCard
          title="Traitements"
          icon={<Pill className="w-5 h-5" />}
          actions={
            <Link href={`/doctor/patients/${id}/treatments/new`} className="text-green-600 hover:text-green-800">
              <Plus size={18} />
            </Link>
          }
        >
          {treatments.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucun traitement</p>
          ) : (
            <ul className="space-y-2">
              {treatments.slice(0, 3).map((t) => (
                <li key={t.id} className="flex justify-between items-center border-b pb-1">
                  <span className="font-medium">{t.medication}</span>
                  <Link href={`/doctor/patients/${id}/treatments/${t.id}`} className="text-blue-600">
                    <ChevronRight size={16} />
                  </Link>
                </li>
              ))}
              {treatments.length > 3 && (
                <Link href={`/doctor/patients/${id}/treatments`} className="text-blue-600 text-sm">
                  Voir les {treatments.length} traitements
                </Link>
              )}
            </ul>
          )}
        </WidgetCard>

        {/* Widget Visites */}
        <WidgetCard
          title="Visites"
          icon={<FileText className="w-5 h-5" />}
          actions={
            <Link href={`/doctor/patients/${id}/visits/new`} className="text-green-600 hover:text-green-800">
              <Plus size={18} />
            </Link>
          }
        >
          {visits.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucune visite</p>
          ) : (
            <ul className="space-y-2">
              {visits.slice(0, 3).map((v) => (
                <li key={v.id} className="flex justify-between items-center">
                  <span>{new Date(v.date).toLocaleDateString()}</span>
                  <Link href={`/doctor/patients/${id}/visits/${v.id}`} className="text-blue-600">
                    <ChevronRight size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </WidgetCard>

        {/* Widget Rendez-vous */}
        <WidgetCard
          title="Rendez-vous"
          icon={<Calendar className="w-5 h-5" />}
          actions={null}
        >
          {appointments.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucun rendez-vous</p>
          ) : (
            <ul className="space-y-3">
              {appointments.map((apt) => (
                <li key={apt.id} className="border rounded p-2">
                  <div className="flex justify-between">
                    <span className="font-medium">{new Date(apt.date).toLocaleString()}</span>
                    <div className="flex gap-1">
                      {apt.status === "PENDING" && (
                        <>
                          <button onClick={() => handleUpdateAppointmentStatus(apt.id, "CONFIRMED")} title="Confirmer">
                            <CheckCircle size={16} className="text-green-600" />
                          </button>
                          <button onClick={() => handleUpdateAppointmentStatus(apt.id, "CANCELLED")} title="Annuler">
                            <XCircle size={16} className="text-red-600" />
                          </button>
                        </>
                      )}
                      {apt.status === "CONFIRMED" && (
                        <button onClick={() => handleUpdateAppointmentStatus(apt.id, "CANCELLED")} title="Annuler">
                          <XCircle size={16} className="text-red-600" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">{apt.reason || "Consultation"}</p>
                  <p className={`text-xs ${apt.status === "CONFIRMED" ? "text-green-600" : apt.status === "CANCELLED" ? "text-red-600" : "text-yellow-600"}`}>
                    Statut : {apt.status === "CONFIRMED" ? "Confirmé" : apt.status === "CANCELLED" ? "Annulé" : "En attente"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </WidgetCard>

        {/* Widget Analyses */}
        <WidgetCard
          title="Analyses"
          icon={<FileText className="w-5 h-5" />}
          actions={
            <button 
              onClick={() => setShowAnalysisModal(true)} 
              className="text-green-600 hover:text-green-800"
            >
              <Plus size={18} />
            </button>
          }
        >
          {analyses.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucune analyse</p>
          ) : (
            <ul className="space-y-3">
              {analyses.map((a) => (
                <li key={a.id} className="border-b pb-2">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{a.type}</p>
                      <p className="text-xs text-gray-500">{new Date(a.date).toLocaleDateString()}</p>
                      {a.result && <p className="text-xs mt-1 text-gray-600">Résultat: {a.result}</p>}
                      {a.notes && <p className="text-xs text-gray-500 mt-1">Notes: {a.notes}</p>}
                    </div>
                    <div className="flex gap-2 ml-4">
                      {a.fileUrl && (
                        <button
                          onClick={() => openAnalysisFile(a.fileUrl)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Voir le fichier"
                        >
                          <Eye size={16} />
                        </button>
                      )}
                      <button 
                        onClick={() => toggleVisibility(a.id, a.isVisibleToPatient)}
                        className="text-gray-500 hover:text-gray-700"
                        title={a.isVisibleToPatient ? "Masquer au patient" : "Rendre visible au patient"}
                      >
                        {a.isVisibleToPatient ? <Unlock size={16} /> : <Lock size={16} />}
                      </button>
                      <button 
                        onClick={() => router.push(`/doctor/patients/${id}/analyses/upload?edit=${a.id}`)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Modifier"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteAnalysis(a.id)}
                        className="text-red-600 hover:text-red-800"
                        title="Supprimer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </WidgetCard>

        {/* Widget IA Prédictions */}
        <WidgetCard
          title="Détection cancer de la peau (IA)"
          icon={<Brain className="w-5 h-5" />}
          actions={
            <Link href={`/doctor/patients/${id}/ai/upload`} className="text-green-600 hover:text-green-800">
              <Plus size={18} />
            </Link>
          }
        >
          {aiPredictions.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucune analyse IA</p>
          ) : (
            <ul className="space-y-2">
              {aiPredictions.map((pred) => (
                <li 
                  key={pred.id} 
                  onClick={() => setSelectedPrediction(pred)}
                  className="text-sm border-b pb-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs text-gray-500">{new Date(pred.createdAt).toLocaleDateString()}</p>
                      <p className="font-medium">
                        {pred.hasSkinCancer ? (
                          <span className="text-red-600">⚠️ Anomalie détectée</span>
                        ) : (
                          <span className="text-green-600">✅ Aucune anomalie</span>
                        )}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        Confiance: {Math.round(pred.confidence * 100)}%
                      </p>
                      <span className="text-xs text-blue-500">Cliquez pour voir détails →</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </WidgetCard>
      </div>

      {/* Modal d'ajout d'analyse */}
      {showAnalysisModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-semibold">Ajouter une analyse</h2>
              <button onClick={() => setShowAnalysisModal(false)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Type d'analyse *</label>
                <input
                  type="text"
                  value={analysisType}
                  onChange={(e) => setAnalysisType(e.target.value)}
                  className="w-full p-2 border rounded-lg"
                  placeholder="Ex: Analyse sanguine, Radiographie..."
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {suggestedTypes.map((suggested) => (
                    <button
                      key={suggested}
                      type="button"
                      onClick={() => setAnalysisType(suggested)}
                      className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-full"
                    >
                      {suggested}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Résultat (optionnel)</label>
                <textarea
                  value={analysisResult}
                  onChange={(e) => setAnalysisResult(e.target.value)}
                  className="w-full p-2 border rounded-lg"
                  rows={2}
                  placeholder="Résultats de l'analyse..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Fichier *</label>
                {!uploadFile ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-blue-500"
                       onClick={() => document.getElementById('modal-file-input')?.click()}>
                    <input id="modal-file-input" type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={handleFileChange} className="hidden" />
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Cliquez pour choisir un fichier</p>
                    <p className="text-xs text-gray-400">PDF, PNG, JPG (Max 10 MB)</p>
                  </div>
                ) : (
                  <div className="border rounded-lg p-3 bg-gray-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {uploadFile.type.startsWith('image/') ? 
                        <ImageIcon className="w-6 h-6 text-blue-500" /> : 
                        <FileText className="w-6 h-6 text-red-500" />
                      }
                      <span className="text-sm">{uploadFile.name}</span>
                    </div>
                    <button type="button" onClick={() => setUploadFile(null)} className="text-red-500">
                      <X size={16} />
                    </button>
                  </div>
                )}
                {preview && (
                  <div className="mt-2">
                    <img src={preview} alt="Prévisualisation" className="max-h-32 rounded-lg object-contain" />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Notes (optionnel)</label>
                <textarea
                  value={analysisNotes}
                  onChange={(e) => setAnalysisNotes(e.target.value)}
                  className="w-full p-2 border rounded-lg"
                  rows={2}
                  placeholder="Informations complémentaires..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 p-4 border-t">
              <button onClick={() => setShowAnalysisModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">
                Annuler
              </button>
              <button onClick={handleAddAnalysis} disabled={uploading || !uploadFile || !analysisType} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {uploading ? "Ajout en cours..." : "Ajouter"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal pour afficher le diagnostic IA complet */}
      {selectedPrediction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-600" />
                Diagnostic IA - {new Date(selectedPrediction.createdAt).toLocaleDateString()}
              </h2>
              <button 
                onClick={() => setSelectedPrediction(null)} 
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-4 space-y-4">
              {/* Résultat principal */}
              <div className={`p-3 rounded-lg ${selectedPrediction.hasSkinCancer ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
                <p className="font-semibold mb-1">Résultat :</p>
                <p className={selectedPrediction.hasSkinCancer ? 'text-red-700' : 'text-green-700'}>
                  {selectedPrediction.hasSkinCancer ? '⚠️ Anomalie suspecte détectée' : '✅ Aucune anomalie détectée'}
                </p>
              </div>
              
              {/* Confiance */}
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="font-semibold mb-1">Niveau de confiance :</p>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className={`h-2.5 rounded-full ${selectedPrediction.hasSkinCancer ? 'bg-red-600' : 'bg-green-600'}`}
                    style={{ width: `${Math.round(selectedPrediction.confidence * 100)}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600 mt-1">{Math.round(selectedPrediction.confidence * 100)}%</p>
              </div>
              
              {/* Type de cancer probable */}
              {selectedPrediction.cancerType && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="font-semibold mb-1">Type probable :</p>
                  <p className="text-blue-700">{selectedPrediction.cancerType}</p>
                </div>
              )}
              
              {/* Diagnostic complet IA */}
              {selectedPrediction.llmDiagnosis && (
                <div className="bg-purple-50 p-3 rounded-lg">
                  <p className="font-semibold mb-1">Diagnostic détaillé :</p>
                  <p className="text-purple-700 text-sm leading-relaxed">{selectedPrediction.llmDiagnosis}</p>
                </div>
              )}
              
              {/* Actions */}
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button 
                  onClick={() => setSelectedPrediction(null)} 
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                >
                  Fermer
                </button>
                <button 
                  onClick={() => addAIDiagnosisToMedicalRecord(selectedPrediction)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Ajouter au dossier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function WidgetCard({ title, icon, actions, children }: any) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-gray-700 font-semibold">
          {icon}
          <span>{title}</span>
        </div>
        <div className="flex gap-2">{actions}</div>
      </div>
      {children}
    </div>
  );
}

function InfoRow({ label, value, icon }: any) {
  return (
    <div className="flex items-center gap-2">
      {icon && <span className="text-gray-400">{icon}</span>}
      <span className="text-gray-600 w-36 text-sm">{label} :</span>
      <span className="font-medium text-sm truncate">{value || "—"}</span>
    </div>
  );
}