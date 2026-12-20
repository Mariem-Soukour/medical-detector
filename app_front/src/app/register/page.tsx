"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, Phone, MapPin, Stethoscope, Briefcase, ArrowRight, Eye, EyeOff, Key, Building, Shield, Heart, Activity, PlusCircle } from "lucide-react";
import toast from "react-hot-toast";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "PATIENT",
    address: "",
    specialty: "",
    doctorId: "",
    clinicCode: "",
    adminSecret: "",
    licenseCode: "",
  });

  useEffect(() => {
    if (form.role === "SECRETARY") {
      setLoadingDoctors(true);
      fetch("http://localhost:3001/doctors/list")
        .then((res) => res.json())
        .then((data) => {
          setDoctors(Array.isArray(data) ? data : []);
          setLoadingDoctors(false);
        })
        .catch(() => {
          setDoctors([]);
          setLoadingDoctors(false);
        });
    } else {
      setDoctors([]);
    }
  }, [form.role]);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const validateForm = () => {
    if (!form.firstName || !form.lastName || !form.email || !form.phone || !form.password) {
      setError("Tous les champs obligatoires doivent être remplis");
      return false;
    }
    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return false;
    }
    if (form.role === "PATIENT" && !form.address) {
      setError("L'adresse est obligatoire pour les patients");
      return false;
    }
    if (form.role === "DOCTOR" && !form.licenseCode) {
      setError("Veuillez saisir votre code de licence médicale");
      return false;
    }
    if (form.role === "SECRETARY") {
      if (!form.doctorId) {
        setError("Veuillez sélectionner un médecin");
        return false;
      }
      if (!form.clinicCode) {
        setError("Veuillez saisir le code de la clinique");
        return false;
      }
    }
    if (form.role === "ADMIN" && !form.adminSecret) {
      setError("Veuillez saisir le secret d'administration");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setError("");

    const payload: any = {
      email: form.email,
      password: form.password,
      role: form.role,
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone,
    };

    if (form.role === "PATIENT") payload.address = form.address;
    if (form.role === "DOCTOR") {
      payload.specialty = form.specialty;
      payload.licenseCode = form.licenseCode;
    }
    if (form.role === "SECRETARY") {
      payload.address = form.address;
      payload.doctorId = form.doctorId;
      payload.clinicCode = form.clinicCode;
    }
    if (form.role === "ADMIN") payload.adminSecret = form.adminSecret;

    try {
      const signupRes = await fetch("http://localhost:3001/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const signupData = await signupRes.json();
      if (!signupRes.ok) {
        setError(signupData.message || "Erreur lors de l'inscription");
        return;
      }

      const loginRes = await fetch("http://localhost:3001/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const loginData = await loginRes.json();
      if (!loginRes.ok) {
        toast.success("Compte créé ! Veuillez vous connecter.");
        router.push("/login");
        return;
      }

      localStorage.setItem("token", loginData.access_token);
      localStorage.setItem("user", JSON.stringify(loginData.user));
      toast.success("Compte créé et connecté !");
      router.push(`/${loginData.user.role.toLowerCase()}`);
    } catch (err) {
      setError("Erreur de connexion au serveur");
    } finally {
      setIsLoading(false);
    }
  };

  const roleTabs = [
    { id: "PATIENT", label: "Patient", icon: <User className="w-4 h-4" /> },
    { id: "DOCTOR", label: "Médecin", icon: <Stethoscope className="w-4 h-4" /> },
    { id: "SECRETARY", label: "Secrétaire", icon: <Briefcase className="w-4 h-4" /> },
    { id: "ADMIN", label: "Admin", icon: <Shield className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] py-12 px-4 relative overflow-hidden select-none">
      {/* Icônes flottantes en arrière-plan */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <Heart className="absolute text-teal-500 w-12 h-12 top-12 left-10 animate-bounce" style={{ animationDuration: '6s' }} />
        <Activity className="absolute text-blue-500 w-16 h-16 bottom-24 left-24 animate-pulse" style={{ animationDuration: '4s' }} />
        <Stethoscope className="absolute text-indigo-500 w-14 h-14 top-1/3 right-12 animate-bounce" style={{ animationDuration: '7s' }} />
        <PlusCircle className="absolute text-emerald-500 w-10 h-10 bottom-12 right-1/3 animate-ping" style={{ animationDuration: '5s' }} />
      </div>

      <div className="max-w-5xl w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 relative z-10">
        <div className="grid md:grid-cols-2">
          
          {/* Côté gauche - Branding */}
          <div className="bg-gradient-to-br from-teal-600 via-teal-700 to-blue-800 p-10 text-white flex flex-col justify-between relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full filter blur-xl"></div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Stethoscope className="w-8 h-8 text-teal-300" />
                <h2 className="text-3xl font-extrabold tracking-tight">MedicalAI</h2>
              </div>
              <div className="h-1 w-14 bg-teal-400 rounded-full mb-6"></div>
              <p className="text-teal-100 text-base leading-relaxed">
                Créez votre compte et rejoignez la plateforme de gestion médicale nouvelle génération.
              </p>
            </div>
            <ul className="space-y-3 text-sm font-medium text-teal-50/90 mt-8">
              <li className="flex items-center gap-3 bg-white/5 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                <span className="text-teal-300 font-bold">✓</span> Accès sécurisé 24h/24
              </li>
              <li className="flex items-center gap-3 bg-white/5 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                <span className="text-teal-300 font-bold">✓</span> Suivi médical complet
              </li>
              <li className="flex items-center gap-3 bg-white/5 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                <span className="text-teal-300 font-bold">✓</span> Interface intuitive
              </li>
            </ul>
          </div>

          {/* Côté droit - Formulaire */}
          <div className="p-10 bg-white">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Créer un compte</h3>
            <p className="text-sm text-slate-500 mb-6">Choisissez votre profil pour commencer</p>

            {/* Onglets rôles */}
            <div className="flex flex-wrap gap-1 bg-slate-100 p-1.5 rounded-2xl mb-8 border border-slate-200">
              {roleTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleChange("role", tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold rounded-xl transition-all ${
                    form.role === tab.id
                      ? "bg-white text-teal-600 shadow-sm border border-slate-200/50"
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-3.5 rounded-xl text-xs font-medium">
                  {error}
                </div>
              )}

              {/* Prénom et Nom */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Prénom</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={form.firstName}
                      onChange={(e) => handleChange("firstName", e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm"
                      placeholder="Prénom"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Nom</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={form.lastName}
                      onChange={(e) => handleChange("lastName", e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm"
                      placeholder="Nom"
                    />
                  </div>
                </div>
              </div>

              {/* Email et Téléphone */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm"
                    placeholder="exemple@email.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Téléphone</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm"
                    placeholder="+216 XX XXX XXX"
                  />
                </div>
              </div>

              {/* Adresse pour PATIENT ou SECRETARY */}
              {(form.role === "PATIENT" || form.role === "SECRETARY") && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Adresse {form.role === "PATIENT" ? "*" : "(optionnelle)"}
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required={form.role === "PATIENT"}
                      value={form.address}
                      onChange={(e) => handleChange("address", e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm"
                      placeholder="Adresse complète"
                    />
                  </div>
                </div>
              )}

              {/* Champs spécifiques DOCTOR */}
              {form.role === "DOCTOR" && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Spécialité</label>
                    <div className="relative">
                      <Stethoscope className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={form.specialty}
                        onChange={(e) => handleChange("specialty", e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm"
                        placeholder="Ex: Cardiologue"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Code licence *</label>
                    <div className="relative">
                      <Key className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={form.licenseCode}
                        onChange={(e) => handleChange("licenseCode", e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm"
                        placeholder="ex: MED12345"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Champs spécifiques SECRETARY */}
              {form.role === "SECRETARY" && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Médecin associé *</label>
                    <div className="relative">
                      <Stethoscope className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <select
                        value={form.doctorId}
                        onChange={(e) => handleChange("doctorId", e.target.value)}
                        required
                        className="w-full pl-10 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm appearance-none"
                      >
                        <option value="">Sélectionner</option>
                        {loadingDoctors ? (
                          <option>Chargement...</option>
                        ) : (
                          doctors.map((doc) => (
                            <option key={doc.id} value={doc.id}>
                              {doc.name} {doc.specialty ? `(${doc.specialty})` : ""}
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Code clinique *</label>
                    <div className="relative">
                      <Building className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={form.clinicCode}
                        onChange={(e) => handleChange("clinicCode", e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm"
                        placeholder="ex: CLINIC001"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Champs spécifiques ADMIN */}
              {form.role === "ADMIN" && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Secret d'administration *</label>
                  <div className="relative">
                    <Shield className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={form.adminSecret}
                      onChange={(e) => handleChange("adminSecret", e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm"
                      placeholder="Secret admin"
                    />
                  </div>
                </div>
              )}

              {/* Mot de passe */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Mot de passe</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={form.password}
                      onChange={(e) => handleChange("password", e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-slate-400"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Confirmer</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={form.confirmPassword}
                      onChange={(e) => handleChange("confirmPassword", e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-slate-400"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-4 py-3 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white font-semibold rounded-xl shadow-md transition-all flex justify-center items-center gap-2 disabled:opacity-50 text-sm"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>Créer mon compte <ArrowRight className="h-4 w-4" /></>
                )}
              </button>

              <p className="text-center text-xs text-slate-500 pt-4">
                Déjà un compte ?{" "}
                <button type="button" onClick={() => router.push("/login")} className="text-teal-600 font-semibold hover:underline">
                  Se connecter
                </button>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}