"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileText, Eye, X, Stethoscope, Pill, Activity } from "lucide-react";
import toast from "react-hot-toast";

const BASE_URL = "http://localhost:3001";

interface Disease {
  id: string;
  name: string;
  diagnosedAt: string;
  isChronic: boolean;
  description: string;
}

interface Treatment {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  description: string;
  startDate: string;
  endDate: string;
}

interface Analysis {
  id: string;
  type: string;
  result: string;
  fileUrl: string;
  date: string;
  notes: string;
}

interface MedicalRecord {
  bloodType: string;
  allergies: string;
  chronicDiseases: string;
  surgeries: string;
  currentMedications: string;
  familyHistory: string;
  diseases: Disease[];
  treatments: Treatment[];
  analyses: Analysis[];
}

export default function MedicalRecordPage() {
  const router = useRouter();
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchRecord(token);
  }, []);

  const fetchRecord = async (token?: string) => {
    const authToken = token || localStorage.getItem("token");
    try {
      const res = await fetch(`${BASE_URL}/patients/medical-record`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setRecord(data);
    } catch (err) {
      console.error(err);
      toast.error("Erreur de chargement du dossier médical");
      setRecord(null);
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (path: string | undefined) => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    return `${BASE_URL}${path}`;
  };

  if (loading) return <div className="text-center py-10">Chargement…</div>;

  if (!record) {
    return (
      <div>
        <button onClick={() => router.push("/patient")} className="flex items-center text-gray-600 hover:text-teal-600 mb-6">
          <ArrowLeft size={18} className="mr-1" /> Retour au tableau de bord
        </button>
        <div className="bg-white rounded-xl shadow-sm p-6 text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">Aucun dossier médical trouvé.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button onClick={() => router.push("/patient")} className="flex items-center text-gray-600 hover:text-teal-600 mb-6">
        <ArrowLeft size={18} className="mr-1" /> Retour au tableau de bord
      </button>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <FileText className="h-6 w-6 text-teal-600" />
          Mon dossier médical
        </h1>

        <div className="space-y-6">
          {/* Informations générales */}
          <div>
            <h2 className="text-lg font-semibold mb-3">Informations générales</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
              <div><span className="font-medium">Groupe sanguin :</span> {record.bloodType || "Non renseigné"}</div>
              <div><span className="font-medium">Allergies :</span> {record.allergies || "Aucune"}</div>
              <div className="col-span-2"><span className="font-medium">Maladies chroniques :</span> {record.chronicDiseases || "Aucune"}</div>
              <div className="col-span-2"><span className="font-medium">Traitements en cours :</span> {record.currentMedications || "Aucun"}</div>
            </div>
          </div>

          {/* Maladies (seulement celles autorisées) */}
          {record.diseases && record.diseases.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Activity className="h-5 w-5 text-teal-600" /> Maladies
              </h2>
              <ul className="space-y-2">
                {record.diseases.map((d: Disease, i: number) => (
                  <li key={i} className="bg-gray-50 p-3 rounded-lg">
                    <span className="font-medium">{d.name}</span> {d.isChronic && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full ml-2">Chronique</span>}
                    {d.diagnosedAt && <span className="text-sm text-gray-500 ml-2">Diagnostiqué le {new Date(d.diagnosedAt).toLocaleDateString()}</span>}
                    {d.description && <p className="text-sm text-gray-600 mt-1">{d.description}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Traitements (seulement ceux autorisés) */}
          {record.treatments && record.treatments.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Pill className="h-5 w-5 text-teal-600" /> Traitements
              </h2>
              <ul className="space-y-2">
                {record.treatments.map((t: Treatment, i: number) => (
                  <li key={i} className="bg-gray-50 p-3 rounded-lg">
                    <span className="font-medium">{t.medication}</span> {t.dosage && `- ${t.dosage}`} {t.frequency && `(${t.frequency})`}
                    {t.description && <p className="text-sm text-gray-600 mt-1">{t.description}</p>}
                    <p className="text-xs text-gray-400 mt-1">
                      Du {new Date(t.startDate).toLocaleDateString()} {t.endDate && `au ${new Date(t.endDate).toLocaleDateString()}`}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Analyses (seulement celles autorisées) */}
          {record.analyses && record.analyses.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-teal-600" /> Analyses médicales
              </h2>
              <ul className="space-y-2">
                {record.analyses.map((a: Analysis, i: number) => (
                  <li key={i} className="bg-gray-50 p-3 rounded-lg flex justify-between items-center">
                    <div className="flex-1">
                      <span className="font-medium">{a.type}</span> - {new Date(a.date).toLocaleDateString()}
                      {a.result && <p className="text-sm mt-1">Résultat : {a.result}</p>}
                      {a.notes && <p className="text-sm text-gray-600">{a.notes}</p>}
                    </div>
                    {a.fileUrl && (
                      <button
                        onClick={() => setSelectedImage(getImageUrl(a.fileUrl))}
                        className="text-teal-600 hover:text-teal-800 ml-3"
                        title="Voir l'image"
                      >
                        <Eye size={18} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(!record.diseases || record.diseases.length === 0) && 
           (!record.treatments || record.treatments.length === 0) && 
           (!record.analyses || record.analyses.length === 0) && (
            <div className="bg-gray-50 rounded-lg p-8 text-center text-gray-500">
              Aucune information médicale n'est actuellement partagée avec vous.
            </div>
          )}
        </div>
      </div>

      {/* Modal pour afficher l'image */}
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
    </div>
  );
}