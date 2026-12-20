"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { doctorApi } from "@/lib/api/doctor";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const router = useRouter();

  const handleSearch = async (value: string) => {
    setQuery(value);

    if (!value.trim()) {
      setResults([]);
      return;
    }

    const res = await doctorApi.searchPatients(value);
    setResults(res.data);
  };

  return (
    <div className="relative">
      <input
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="🔍 Rechercher patient..."
        className="w-full p-3 border rounded-lg"
      />

      {results.length > 0 && (
        <div className="absolute bg-white shadow-lg w-full mt-2 rounded-lg z-10">
          {results.map((p) => (
            <div
              key={p.id}
              onClick={() => router.push(`/doctor/patients/${p.id}`)}
              className="p-3 hover:bg-gray-100 cursor-pointer"
            >
              {p.user.profile.firstName} {p.user.profile.lastName}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}