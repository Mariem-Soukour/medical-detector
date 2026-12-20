"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Plus, Pencil, Trash2, User, Stethoscope } from "lucide-react";
import toast from "react-hot-toast";

interface Patient {
  id: string;
  user: {
    email: string;
    profile: {
      firstName: string;
      lastName: string;
      phone: string;
    };
  };
  doctor: {
    user: {
      profile: {
        firstName: string;
        lastName: string;
      };
    };
  } | null;
  doctorName?: string | null;
}

export default function SecretaryPatientsList() {
  const router = useRouter();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filtered, setFiltered] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchPatients(token);
  }, []);

  const fetchPatients = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/secretaries/patients/search", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setPatients(data);
      setFiltered(data);
    } catch {
      toast.error("Erreur de chargement des patients");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!search.trim()) {
      setFiltered(patients);
      return;
    }
    const q = search.toLowerCase();
    setFiltered(
      patients.filter(
        (p) =>
          p.user.profile.firstName?.toLowerCase().includes(q) ||
          p.user.profile.lastName?.toLowerCase().includes(q) ||
          p.user.profile.phone?.includes(q)
      )
    );
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer ce patient ?")) return;
    const token = localStorage.getItem("token");
    try {
      await fetch(`http://localhost:3001/secretaries/patients/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Patient supprimé");
      fetchPatients(token!);
    } catch {
      toast.error("Erreur suppression");
    }
  };

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Patients assignés</h1>
        <Link
          href="/secretary/patients/new"
          className="flex items-center gap-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus size={18} /> Nouveau patient
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex gap-2">
        <input
          type="text"
          placeholder="Rechercher par nom, prénom ou téléphone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleSearch()}
          className="flex-1 p-2 border rounded-lg"
        />
        <button onClick={handleSearch} className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          <Search size={18} />
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-gray-500">
          Aucun patient assigné trouvé.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="p-3">Nom</th>
                <th className="p-3">Email</th>
                <th className="p-3">Téléphone</th>
                <th className="p-3">Médecin traitant</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-medium">
                    <div className="flex items-center gap-2">
                      <User size={16} className="text-gray-400" />
                      {p.user.profile.firstName} {p.user.profile.lastName}
                    </div>
                  </td>
                  <td className="p-3 text-sm">{p.user.email}</td>
                  <td className="p-3 text-sm">{p.user.profile.phone || "—"}</td>
                  <td className="p-3 text-sm">
                    {p.doctorName ? (
                      <div className="flex items-center gap-1">
                        <Stethoscope size={14} className="text-blue-500" />
                        {p.doctorName}
                      </div>
                    ) : p.doctor ? (
                      <div className="flex items-center gap-1">
                        <Stethoscope size={14} className="text-blue-500" />
                        Dr. {p.doctor.user.profile.firstName} {p.doctor.user.profile.lastName}
                      </div>
                    ) : (
                      <span className="text-red-500">Non assigné</span>
                    )}
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/secretary/patients/${p.id}/edit`} className="text-blue-600 hover:text-blue-800">
                        <Pencil size={16} />
                      </Link>
                      <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:text-red-800">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}