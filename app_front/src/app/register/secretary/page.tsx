"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { validateStrongPassword } from "@/lib/validators";

interface Doctor {
  id: string;
  name: string;
  specialty?: string;
}

export default function RegisterSecretary() {
  const router = useRouter();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    address: "",
    email: "",
    password: "",
    confirmPassword: "",
    doctorId: "",
  });

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    doctorId: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState("");

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch("http://localhost:3001/doctors/list");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setDoctors(Array.isArray(data) ? data : []);
        setFetchError(false);
      } catch (err) {
        console.error("Erreur chargement médecins", err);
        setFetchError(true);
        setDoctors([]);
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
  }, []);

  const validatePhone = (phone: string) => /^[0-9]{8}$/.test(phone);
  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validateField = (field: string, value: string) => {
    switch (field) {
      case "email":
        if (!value) return "Email requis";
        if (!validateEmail(value)) return "Email invalide";
        return "";
      case "password":
        if (!value) return "Mot de passe requis";
        return validateStrongPassword(value) || "";
      case "confirmPassword":
        if (value !== form.password) return "Les mots de passe ne correspondent pas";
        return "";
      case "firstName":
        if (!value) return "Prénom requis";
        return "";
      case "lastName":
        if (!value) return "Nom requis";
        return "";
      case "phone":
        if (!value) return "Téléphone requis";
        if (!validatePhone(value)) return "Téléphone invalide (8 chiffres)";
        return "";
      case "doctorId":
        if (!value) return "Veuillez sélectionner un médecin";
        return "";
      default:
        return "";
    }
  };

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  };

  const handleRegister = async () => {
    const newErrors = {
      firstName: validateField("firstName", form.firstName),
      lastName: validateField("lastName", form.lastName),
      phone: validateField("phone", form.phone),
      email: validateField("email", form.email),
      password: validateField("password", form.password),
      confirmPassword: validateField("confirmPassword", form.confirmPassword),
      doctorId: validateField("doctorId", form.doctorId),
    };
    setErrors(newErrors);
    if (Object.values(newErrors).some((err) => err !== "")) return;

    setIsLoading(true);
    setGeneralError("");

    const payload = {
      email: form.email,
      password: form.password,
      role: "SECRETARY",
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone,
      address: form.address || undefined,
      doctorId: form.doctorId,
    };

    try {
      const res = await fetch("http://localhost:3001/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setGeneralError(
          typeof data.message === "string"
            ? data.message
            : Array.isArray(data.message)
            ? data.message[0]
            : "Erreur lors de l'inscription"
        );
        return;
      }
      alert("Compte créé avec succès !");
      router.push("/login?role=SECRETARY");
    } catch (err) {
      console.error(err);
      setGeneralError("Erreur de connexion au serveur");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-50 py-8">
      <div className="bg-white p-8 rounded-xl shadow-lg w-96">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Inscription</h2>
        <p className="text-center text-gray-500 mb-6">Espace Secrétaire</p>

        {generalError && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
            {generalError}
          </div>
        )}

        {fetchError && !loadingDoctors && (
          <div className="mb-4 p-3 bg-yellow-100 text-yellow-800 rounded-lg text-sm">
            ⚠️ Impossible de charger la liste des médecins. Vérifiez que le backend tourne sur le port 3001.
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <input
              placeholder="Prénom *"
              value={form.firstName}
              onChange={(e) => handleChange("firstName", e.target.value)}
              className={`w-full p-3 border rounded-lg ${
                errors.firstName ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
          </div>
          <div>
            <input
              placeholder="Nom *"
              value={form.lastName}
              onChange={(e) => handleChange("lastName", e.target.value)}
              className={`w-full p-3 border rounded-lg ${
                errors.lastName ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
          </div>
        </div>

        <div className="mb-3">
          <input
            placeholder="Téléphone (8 chiffres) *"
            value={form.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            className={`w-full p-3 border rounded-lg ${
              errors.phone ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
        </div>

        <div className="mb-3">
          <input
            placeholder="Adresse"
            value={form.address}
            onChange={(e) => handleChange("address", e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />
        </div>

        <div className="mb-3">
          <input
            type="email"
            placeholder="Email *"
            value={form.email}
            onChange={(e) => handleChange("email", e.target.value)}
            className={`w-full p-3 border rounded-lg ${
              errors.email ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
        </div>

        {/* Champ SELECT pour le médecin */}
        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Médecin associé *
          </label>
          {loadingDoctors ? (
            <p className="text-gray-500 text-sm">Chargement des médecins...</p>
          ) : (
            <select
              value={form.doctorId}
              onChange={(e) => handleChange("doctorId", e.target.value)}
              className={`w-full p-3 border rounded-lg ${
                errors.doctorId ? "border-red-500" : "border-gray-300"
              }`}
            >
              <option value="">-- Sélectionner un médecin --</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name} {doctor.specialty ? `(${doctor.specialty})` : ""}
                </option>
              ))}
            </select>
          )}
          {errors.doctorId && <p className="text-red-500 text-sm mt-1">{errors.doctorId}</p>}
          {!loadingDoctors && doctors.length === 0 && !fetchError && (
            <p className="text-amber-600 text-sm mt-1">
              Aucun médecin trouvé. Veuillez d'abord créer un compte médecin.
            </p>
          )}
        </div>

        <div className="mb-3">
          <input
            type="password"
            placeholder="Mot de passe *"
            value={form.password}
            onChange={(e) => handleChange("password", e.target.value)}
            className={`w-full p-3 border rounded-lg ${
              errors.password ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
          <p className="text-xs text-gray-400 mt-1">
            Doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un symbole
          </p>
        </div>

        <div className="mb-4">
          <input
            type="password"
            placeholder="Confirmer le mot de passe *"
            value={form.confirmPassword}
            onChange={(e) => handleChange("confirmPassword", e.target.value)}
            className={`w-full p-3 border rounded-lg ${
              errors.confirmPassword ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
        </div>

        <button
          onClick={handleRegister}
          disabled={isLoading || loadingDoctors}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? "Inscription..." : "Créer un compte"}
        </button>

        <p className="text-center text-gray-500 mt-4">
          Déjà un compte ?{" "}
          <button
            onClick={() => router.push("/login?role=SECRETARY")}
            className="text-blue-600 hover:underline"
          >
            Se connecter
          </button>
        </p>
      </div>
    </div>
  );
}