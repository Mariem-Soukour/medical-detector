"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, User } from "lucide-react";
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
}

export default function PatientsList() {
  const router = useRouter();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filtered, setFiltered] = useState<Patient[]>([]);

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
      const res = await fetch("http://localhost:3001/doctors/patients", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const errorText = await res.text();
        console.error("Patients API error:", res.status, errorText);
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      const patientsArray = Array.isArray(data) ? data : [];
      setPatients(patientsArray);
      setFiltered(patientsArray);
    } catch (err) {
      console.error("Fetch error:", err);
      toast.error("Erreur de chargement des patients");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setFiltered(patients);
      return;
    }
    const q = searchQuery.toLowerCase();
    const filteredList = patients.filter(
      (p) =>
        p.user.profile.firstName?.toLowerCase().includes(q) ||
        p.user.profile.lastName?.toLowerCase().includes(q)
    );
    setFiltered(filteredList);
  };

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Mes patients</h1>

      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Rechercher par nom ou prénom"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-teal-500"
          />
          <button
            onClick={handleSearch}
            className="bg-teal-500 text-white px-6 py-2 rounded-lg hover:bg-teal-600"
          >
            <Search size={20} />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center">
          <p className="text-gray-500">Aucun patient trouvé.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((patient) => (
            <div
              key={patient.id}
              className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition cursor-pointer"
              onClick={() => router.push(`/doctor/patients/${patient.id}`)}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                  <User size={20} className="text-teal-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-800">
                    {patient.user.profile.firstName} {patient.user.profile.lastName}
                  </p>
                  <p className="text-sm text-gray-500">{patient.user.email}</p>
                  <p className="text-sm text-gray-500">
                    {patient.user.profile.phone || "Pas de téléphone"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}