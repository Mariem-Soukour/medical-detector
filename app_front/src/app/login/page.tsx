"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowRight, Eye, EyeOff, User, Stethoscope, Briefcase, Shield, Heart, Activity, PlusCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<"PATIENT" | "DOCTOR" | "SECRETARY" | "ADMIN">("PATIENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Veuillez remplir tous les champs");
      return;
    }
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:3001/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Email ou mot de passe incorrect");
        return;
      }

      const userRole = data.user.role;
      if (userRole !== role) {
        const roleName = 
          role === "PATIENT" ? "patient" :
          role === "DOCTOR" ? "médecin" :
          role === "SECRETARY" ? "secrétaire" : "administrateur";
        setError(`Ce compte n'est pas un compte ${roleName}. Veuillez sélectionner le bon profil.`);
        return;
      }

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));
      toast.success("Connexion réussie");
      
      // ✅ Utiliser router.push au lieu de window.location.href
      const roleLower = userRole.toLowerCase();
      router.push(`/${roleLower}`);
      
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
      {/* Floating Random Medical Icons in Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <Heart className="absolute text-teal-500 w-12 h-12 top-12 left-10 animate-bounce transition-all duration-1000 ease-in-out" style={{ animationDuration: '6s' }} />
        <Activity className="absolute text-blue-500 w-16 h-16 bottom-24 left-24 animate-pulse" style={{ animationDuration: '4s' }} />
        <Stethoscope className="absolute text-indigo-500 w-14 h-14 top-1/3 right-12 animate-bounce" style={{ animationDuration: '7s' }} />
        <PlusCircle className="absolute text-emerald-500 w-10 h-10 bottom-12 right-1/3 animate-ping" style={{ animationDuration: '5s' }} />
        <Activity className="absolute text-teal-600 w-8 h-8 top-10 right-1/4 animate-pulse" style={{ animationDuration: '3s' }} />
      </div>

      <div className="max-w-5xl w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 relative z-10 transition-all">
        <div className="grid md:grid-cols-2">
          
          {/* Left Side: Brand Accent */}
          <div className="bg-gradient-to-br from-teal-600 via-teal-700 to-blue-800 p-10 text-white flex flex-col justify-between relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full filter blur-xl"></div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Stethoscope className="w-8 h-8 text-teal-300" />
                <h2 className="text-3xl font-extrabold tracking-tight">MedicalAI</h2>
              </div>
              <div className="h-1 w-14 bg-teal-400 rounded-full mb-6"></div>
              <p className="text-teal-100 text-base leading-relaxed">
                Connectez-vous pour accéder à votre espace de décision médicale et gérer vos analyses en toute sécurité.
              </p>
            </div>
            <ul className="space-y-3 text-sm font-medium text-teal-50/90 mt-8">
              <li className="flex items-center gap-3 bg-white/5 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                <span className="text-teal-300 font-bold">✓</span> Analyse d'images dermatologiques par IA
              </li>
              <li className="flex items-center gap-3 bg-white/5 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                <span className="text-teal-300 font-bold">✓</span> Dossier médical numérique complet
              </li>
              <li className="flex items-center gap-3 bg-white/5 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                <span className="text-teal-300 font-bold">✓</span> Génération de rapports cliniques
              </li>
            </ul>
          </div>

          {/* Right Side: Form */}
          <div className="p-10 bg-white flex flex-col justify-center">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Espace Connexion</h3>
            <p className="text-sm text-slate-500 mb-6">Choisissez votre profil pour continuer</p>

            {/* Role Tabs */}
            <div className="flex flex-wrap gap-1 bg-slate-100 p-1.5 rounded-2xl mb-8 border border-slate-200">
              {roleTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRole(tab.id as any)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold rounded-xl transition-all ${
                    role === tab.id
                      ? "bg-white text-teal-600 shadow-sm border border-slate-200/50"
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-5">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-3.5 rounded-xl text-xs font-medium animate-shake">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Adresse e-mail</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm transition-all placeholder:text-slate-400"
                    placeholder="exemple@email.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 text-sm transition-all placeholder:text-slate-400"
                    placeholder="••••••••"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)} 
                    className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-md transition"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center cursor-pointer select-none">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 bg-slate-50" />
                  <span className="ml-2 text-xs font-medium text-slate-600">Se souvenir de moi</span>
                </label>
                <button type="button" onClick={() => router.push("/forgot-password")} className="text-xs font-semibold text-teal-600 hover:text-teal-700 hover:underline">
                  Mot de passe oublié ?
                </button>
              </div>

              <button 
                type="submit" 
                disabled={isLoading} 
                className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white font-semibold rounded-xl shadow-md shadow-teal-600/10 hover:shadow-lg hover:shadow-teal-600/20 active:scale-[0.99] transition-all flex justify-center items-center gap-2 disabled:opacity-50 disabled:pointer-events-none text-sm"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>Se connecter <ArrowRight className="h-4 w-4" /></>
                )}
              </button>

              <p className="text-center text-xs text-slate-500 pt-2">
                Pas encore de compte ?{" "}
                <button type="button" onClick={() => router.push("/register")} className="text-teal-600 font-semibold hover:underline">
                  Inscrivez-vous
                </button>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}