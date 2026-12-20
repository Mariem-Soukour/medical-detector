"use client";

import { useState } from "react";
import { Lock, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";

const BASE_URL = "http://localhost:3001";

interface PermissionsProps {
  patientId: string;
  currentPermissions: {
    canViewGeneralInfo: boolean;
    canViewDiseases: boolean;
    canViewTreatments: boolean;
    canViewAnalyses: boolean;
  };
  onUpdate: () => void;
}

export default function PermissionsManager({ patientId, currentPermissions, onUpdate }: PermissionsProps) {
  const [permissions, setPermissions] = useState(currentPermissions);
  const [saving, setSaving] = useState(false);

  const handleToggle = async (key: keyof typeof permissions) => {
    const newPermissions = { ...permissions, [key]: !permissions[key] };
    setPermissions(newPermissions);
    setSaving(true);
    
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${BASE_URL}/doctors/patient/${patientId}/permissions`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newPermissions),
      });
      if (!res.ok) throw new Error();
      toast.success("Visibilité mise à jour");
      onUpdate();
    } catch {
      toast.error("Erreur de mise à jour");
      setPermissions(currentPermissions);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Lock className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">Contrôle de Visibilité</h2>
          <p className="text-xs text-gray-500">Gérez ce que le patient peut voir dans son dossier</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PermissionToggle label="Infos Générales" enabled={permissions.canViewGeneralInfo} onToggle={() => handleToggle("canViewGeneralInfo")} />
        <PermissionToggle label="Maladies" enabled={permissions.canViewDiseases} onToggle={() => handleToggle("canViewDiseases")} />
        <PermissionToggle label="Traitements" enabled={permissions.canViewTreatments} onToggle={() => handleToggle("canViewTreatments")} />
        <PermissionToggle label="Analyses" enabled={permissions.canViewAnalyses} onToggle={() => handleToggle("canViewAnalyses")} />
      </div>
    </div>
  );
}

function PermissionToggle({ label, enabled, onToggle }: any) {
  return (
    <div className={`flex items-center justify-between p-4 border rounded-xl transition-all ${enabled ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200"}`}>
      <div className="flex items-center gap-3">
        {enabled ? <Eye className="w-5 h-5 text-green-600" /> : <EyeOff className="w-5 h-5 text-gray-400" />}
        <span className={`font-medium ${enabled ? "text-green-800" : "text-gray-600"}`}>{label}</span>
      </div>
      <button
        onClick={onToggle}
        className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${enabled ? "bg-green-600" : "bg-gray-300"}`}
      >
        <div className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform ${enabled ? "translate-x-6" : "translate-x-0"}`} />
      </button>
    </div>
  );
}