"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { validateStrongPassword } from "@/lib/validators";
import { Mail, Lock, User, Phone, MapPin, Stethoscope, ArrowRight, Heart, Activity, PlusCircle } from "lucide-react";

export default function RegisterDoctor() {
  const router = useRouter();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    address: "",
    email: "",
    specialty: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState("");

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
      default:
        return "";
    }
  };

  const handleChange = (field: string, value: string) => {
    setForm({ ...form, [field]: value });
    setErrors({ ...errors, [field]: validateField(field, value) });
  };

  const handleRegister = async () => {
    const newErrors = {
      firstName: validateField("firstName", form.firstName),
      lastName: validateField("lastName", form.lastName),
      phone: validateField("phone", form.phone),
      email: validateField("email", form.email),
      password: validateField("password", form.password),
      confirmPassword: validateField("confirmPassword", form.confirmPassword),
    };
    setErrors(newErrors);

    const hasError = Object.values(newErrors).some((err) => err !== "");
    if (hasError) return;

    setIsLoading(true);
    setGeneralError("");

    const payload = {
      email: form.email,
      password: form.password,
      role: "DOCTOR",
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone,
      address: form.address || undefined,
      specialty: form.specialty || undefined,
    };

    try {
      const registerRes = await fetch("http://localhost:3001/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const registerData = await registerRes.json();
      if (!registerRes.ok) {
        setGeneralError(registerData.message || "Erreur lors de l'inscription");
        return;
      }

      const loginRes = await fetch("http://localhost:3001/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const loginData = await loginRes.json();
      if (!loginRes.ok) {
        alert("Compte créé avec succès ! Veuillez vous connecter.");
        router.push("/login?role=DOCTOR");
        return;
      }

      localStorage.setItem("token", loginData.access_token);
      localStorage.setItem("user", JSON.stringify(loginData.user));
      router.push("/doctor");
    } catch (err) {
      setGeneralError("Erreur de connexion au serveur");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-[#f8fafc] py-12 px-4 relative overflow-hidden select-none">
      {/* Floating Icons Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <Heart className="absolute text-blue-500 w-12 h-12 top-10 left-16 animate-bounce" style={{ animationDuration: '6s' }} />
        <Stethoscope className="absolute text-teal-600 w-16 h-16 bottom-16 right-20 animate-pulse" style={{ animationDuration: '4s' }} />
        <PlusCircle className="absolute text-emerald-500 w-10 h-10 top-1/4 right-1/4 animate-ping" style={{ animationDuration: '7s' }} />
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-slate-100 relative z-10">
        <div className="flex flex-col items-center mb-6">
          <div className="p-3 bg-blue-50 rounded-2xl mb-3 text-blue-600">
            <Stethoscope className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Inscription</h2>
          <p className="text-sm text-slate-500 font-medium">Espace Médecin Premium</p>
        </div>

        {generalError && <div className="mb-4 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-medium">{generalError}</div>}

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Prénom</label>
              <input
                placeholder="Prénom"
                value={form.firstName}
                onChange={(e) => handleChange("firstName", e.target.value)}
                className={`w-full p-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.firstName ? "border-red-400 focus:ring-red-100" : "border-slate-200 focus:ring-blue-500/20 focus:border-blue-500"
                }`}
              />
              {errors.firstName && <p className="text-red-500 text-xs mt-1 font-medium">{errors.firstName}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Nom</label>
              <input
                placeholder="Nom"
                value={form.lastName}
                onChange={(e) => handleChange("lastName", e.target.value)}
                className={`w-full p-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.lastName ? "border-red-400 focus:ring-red-100" : "border-slate-200 focus:ring-blue-500/20 focus:border-blue-500"
                }`}
              />
              {errors.lastName && <p className="text-red-500 text-xs mt-1 font-medium">{errors.lastName}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Téléphone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                placeholder="8 chiffres"
                value={form.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.phone ? "border-red-400 focus:ring-red-100" : "border-slate-200 focus:ring-blue-500/20 focus:border-blue-500"
                }`}
              />
            </div>
            {errors.phone && <p className="text-red-500 text-xs mt-1 font-medium">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Adresse</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                placeholder="Adresse professionnelle"
                value={form.address}
                onChange={(e) => handleChange("address", e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                placeholder="exemple@email.com"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.email ? "border-red-400 focus:ring-red-100" : "border-slate-200 focus:ring-blue-500/20 focus:border-blue-500"
                }`}
              />
            </div>
            {errors.email && <p className="text-red-500 text-xs mt-1 font-medium">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Spécialité</label>
            <div className="relative">
              <Stethoscope className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                placeholder="Ex: Dermatologue, Généraliste..."
                value={form.specialty}
                onChange={(e) => handleChange("specialty", e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => handleChange("password", e.target.value)}
                className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.password ? "border-red-400 focus:ring-red-100" : "border-slate-200 focus:ring-blue-500/20 focus:border-blue-500"
                }`}
              />
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1 font-medium">{errors.password}</p>}
            <p className="text-[10px] text-slate-400 leading-tight mt-1">
              8 caractères min, une majuscule, une minuscule, un chiffre et un symbole (@*?!#$%).
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Confirmer mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                value={form.confirmPassword}
                onChange={(e) => handleChange("confirmPassword", e.target.value)}
                className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.confirmPassword ? "border-red-400 focus:ring-red-100" : "border-slate-200 focus:ring-blue-500/20 focus:border-blue-500"
                }`}
              />
            </div>
            {errors.confirmPassword && <p className="text-red-500 text-xs mt-1 font-medium">{errors.confirmPassword}</p>}
          </div>

          <button
            onClick={handleRegister}
            disabled={isLoading}
            className="w-full mt-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-md shadow-blue-600/10 hover:shadow-lg transition-all disabled:opacity-50 flex justify-center items-center gap-2 text-sm"
          >
            {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Créer un compte"}
          </button>

          <p className="text-center text-xs text-slate-500 pt-2">
            Déjà un compte ?{" "}
            <button onClick={() => router.push("/login?role=DOCTOR")} className="text-blue-600 font-semibold hover:underline">
              Se connecter
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}