"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Key } from "lucide-react";
import toast from "react-hot-toast";

interface Code {
  id: string;
  code: string;
  type: string;
  isUsed: boolean;
  assignedTo?: string;
  expiresAt: string;
}

export default function AdminCodes() {
  const [codes, setCodes] = useState<Code[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCodes = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:3001/admin/codes", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCodes(data);
    } catch {
      toast.error("Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  const generateCode = async (type: "LICENSE" | "CLINIC") => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/admin/codes/${type.toLowerCase()}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      toast.success(`Code ${type} généré`);
      fetchCodes();
    } catch {
      toast.error("Erreur");
    }
  };

  const deleteCode = async (id: string) => {
    if (!confirm("Supprimer ce code ?")) return;
    const token = localStorage.getItem("token");
    try {
      await fetch(`http://localhost:3001/admin/codes/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Code supprimé");
      fetchCodes();
    } catch {
      toast.error("Erreur");
    }
  };

  useEffect(() => {
    fetchCodes();
  }, []);

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Codes de vérification</h2>
        <div className="flex gap-3">
          <button onClick={() => generateCode("LICENSE")} className="bg-teal-500 text-white px-4 py-2 rounded-lg flex items-center gap-2">
            <Plus size={16} /> Générer licence
          </button>
          <button onClick={() => generateCode("CLINIC")} className="bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2">
            <Plus size={16} /> Générer code clinique
          </button>
        </div>
      </div>
      {codes.length === 0 ? (
        <p className="text-gray-500">Aucun code généré.</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr><th className="p-3">Code</th><th className="p-3">Type</th><th className="p-3">Utilisé</th><th className="p-3">Expiration</th><th className="p-3">Assigné à</th><th className="p-3 text-right">Action</th></tr></thead>
            <tbody>
              {codes.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="p-3 font-mono text-sm">{c.code}</td>
                  <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs ${c.type === "LICENSE" ? "bg-teal-100 text-teal-800" : "bg-blue-100 text-blue-800"}`}>{c.type}</span></td>
                  <td className="p-3">{c.isUsed ? "✅ Oui" : "❌ Non"}</td>
                  <td className="p-3">{new Date(c.expiresAt).toLocaleDateString()}</td>
                  <td className="p-3">{c.assignedTo || "—"}</td>
                  <td className="p-3 text-right"><button onClick={() => deleteCode(c.id)}><Trash2 size={16} className="text-red-500" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}