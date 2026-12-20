"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { validateStrongPassword } from "@/lib/validators";

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get("role") || "PATIENT";

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    age: "",
    email: "",
    phone: "",
    address: "",
    doctorId: "",
    specialty: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const validatePhone = (phone: string) => /^[0-9]{8}$/.test(phone);
  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validateAge = (age: string) => {
    const n = Number(age);
    return Number.isInteger(n) && n > 0 && n < 120;
  };

  const handleRegister = async () => {
    // Validations de base
    if (!form.firstName || !form.lastName || !form.age || !form.email || !form.phone || !form.password) {
      setError("Tous les champs obligatoires doivent être remplis");
      return;
    }
    if (!validateEmail(form.email)) {
      setError("Email invalide");
      return;
    }
    if (!validateAge(form.age)) {
      setError("Âge invalide (1-119)");
      return;
    }
    if (!validatePhone(form.phone)) {
      setError("Téléphone invalide (8 chiffres)");
      return;
    }
    const pwdError = validateStrongPassword(form.password);
    if (pwdError) {
      setError(pwdError);
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    setIsLoading(true);
    setError("");

    const payload: any = {
      email: form.email,
      password: form.password,
      role: role,
      firstName: form.firstName,
      lastName: form.lastName,
      age: Number(form.age),
      phone: form.phone,
      address: form.address || undefined,
    };
    if (role === "PATIENT" && form.doctorId) payload.doctorId = form.doctorId;
    if (role === "DOCTOR" && form.specialty) payload.specialty = form.specialty;
    if (role === "SECRETARY" && form.address) payload.address = form.address;

    try {
      // 🔥 Inscription via /auth/signup
      const registerRes = await fetch("http://localhost:3001/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const registerData = await registerRes.json();
      if (!registerRes.ok) {
        setError(registerData.message || "Erreur lors de l'inscription");
        return;
      }

      // 🔥 Connexion automatique via /auth/signin
      const loginRes = await fetch("http://localhost:3001/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const loginData = await loginRes.json();
      if (!loginRes.ok) {
        alert("Compte créé avec succès ! Veuillez vous connecter.");
        router.push(`/login?role=${role}`);
        return;
      }

      localStorage.setItem("token", loginData.access_token);
      localStorage.setItem("user", JSON.stringify(loginData.user));
      router.push(`/dashboard/${loginData.user.role.toLowerCase()}`);
    } catch (err) {
      console.error(err);
      setError("Erreur de connexion au serveur");
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleTitle = () => {
    switch (role) {
      case "PATIENT": return "Patient";
      case "DOCTOR": return "Médecin";
      case "SECRETARY": return "Secrétaire";
      default: return role;
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-50 py-8">
      <div className="bg-white p-8 rounded-xl shadow-lg w-96">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Inscription</h2>
        <p className="text-center text-gray-500 mb-6">Espace {getRoleTitle()}</p>

        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}

        <div className="grid grid-cols-2 gap-3 mb-3">
          <input
            placeholder="Prénom *"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />
          <input
            placeholder="Nom *"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />
        </div>

        <input
          type="number"
          placeholder="Âge *"
          value={form.age}
          onChange={(e) => setForm({ ...form, age: e.target.value })}
          className="w-full mb-3 p-3 border border-gray-300 rounded-lg"
        />

        <input
          type="email"
          placeholder="Email *"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full mb-3 p-3 border border-gray-300 rounded-lg"
        />

        <input
          placeholder="Téléphone (8 chiffres) *"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="w-full mb-3 p-3 border border-gray-300 rounded-lg"
        />

        {role === "PATIENT" && (
          <>
            <input
              placeholder="Adresse"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full mb-3 p-3 border border-gray-300 rounded-lg"
            />
            <input
              placeholder="ID du médecin traitant (optionnel)"
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
              className="w-full mb-3 p-3 border border-gray-300 rounded-lg"
            />
          </>
        )}

        {role === "DOCTOR" && (
          <input
            placeholder="Spécialité"
            value={form.specialty}
            onChange={(e) => setForm({ ...form, specialty: e.target.value })}
            className="w-full mb-3 p-3 border border-gray-300 rounded-lg"
          />
        )}

        {role === "SECRETARY" && (
          <input
            placeholder="Adresse"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full mb-3 p-3 border border-gray-300 rounded-lg"
          />
        )}

        <input
          type="password"
          placeholder="Mot de passe *"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full mb-3 p-3 border border-gray-300 rounded-lg"
        />
        <p className="text-xs text-gray-400 mt-1 mb-3">
          Doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un symbole (@ * ? ! # $ % &)
        </p>

        <input
          type="password"
          placeholder="Confirmer le mot de passe *"
          value={form.confirmPassword}
          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
          className="w-full mb-4 p-3 border border-gray-300 rounded-lg"
        />

        <button
          onClick={handleRegister}
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? "Inscription..." : "Créer un compte"}
        </button>

        <p className="text-center text-gray-500 mt-4">
          Déjà un compte ?{" "}
          <button
            onClick={() => router.push(`/login?role=${role}`)}
            className="text-blue-600 hover:underline"
          >
            Se connecter
          </button>
        </p>
      </div>
    </div>
  );
}