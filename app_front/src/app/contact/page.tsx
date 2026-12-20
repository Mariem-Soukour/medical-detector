"use client";

import { useState, useEffect } from "react";
import { Mail, Phone, MapPin, Send, Clock, Stethoscope, User, MessageSquare, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
}

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "", doctorId: "" });
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loading, setLoading] = useState(false);

  // Charger la liste des médecins
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch("http://localhost:3001/doctors/list");
        if (!res.ok) throw new Error();
        const data = await res.json();
        setDoctors(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Erreur chargement médecins:", error);
        setDoctors([]);
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }
    if (!form.doctorId) {
      toast.error("Veuillez sélectionner un cabinet médical");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3001/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Erreur");
      toast.success("Message envoyé ! Le secrétariat vous répondra rapidement.");
      setForm({ name: "", email: "", message: "", doctorId: "" });
    } catch {
      toast.error("Erreur, veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-teal-50/30 py-16 px-4 sm:px-6">
      <div className="max-w-5xl w-full bg-white rounded-[32px] shadow-2xl border border-slate-100 overflow-hidden transform transition-all">
        <div className="grid md:grid-cols-12">
          
          {/* Côté gauche – Informations de contact */}
          <div className="md:col-span-5 bg-gradient-to-br from-teal-600 via-teal-600 to-blue-700 p-8 md:p-12 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 blur-3xl rounded-full pointer-events-none" />
            
            <div className="space-y-6 relative z-10">
              <h2 className="text-3xl font-black tracking-tight">Contactez-nous</h2>
              <p className="text-teal-100 text-sm font-medium leading-relaxed max-w-sm">
                Une question ou besoin d'un renseignement ? Envoyez un message au secrétariat du médecin de votre choix.
              </p>
            </div>

            <div className="space-y-6 my-12 relative z-10">
              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <Mail className="h-5 w-5 text-teal-200" />
                </div>
                <div className="text-sm">
                  <p className="text-teal-200 font-bold text-xs uppercase tracking-wider">Email General</p>
                  <span className="font-semibold text-white">contact@medicalai.com</span>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <Phone className="h-5 w-5 text-teal-200" />
                </div>
                <div className="text-sm">
                  <p className="text-teal-200 font-bold text-xs uppercase tracking-wider">Téléphone</p>
                  <span className="font-semibold text-white">+216 12 345 678</span>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <MapPin className="h-5 w-5 text-teal-200" />
                </div>
                <div className="text-sm">
                  <p className="text-teal-200 font-bold text-xs uppercase tracking-wider">Adresse</p>
                  <span className="font-semibold text-white">Tunis, Tunisie</span>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <Clock className="h-5 w-5 text-teal-200" />
                </div>
                <div className="text-sm">
                  <p className="text-teal-200 font-bold text-xs uppercase tracking-wider">Horaires Secrétariat</p>
                  <span className="font-semibold text-white">Lun-Ven: 8h-18h, Sam: 9h-13h</span>
                </div>
              </div>
            </div>

            <div className="text-xs text-teal-200/60 font-medium">
              &copy; 2026 MedicalAI. Tous droits réservés.
            </div>
          </div>

          {/* Côté droit – Formulaire pour le visiteur */}
          <div className="md:col-span-7 p-8 md:p-12 bg-white flex flex-col justify-center">
            <div className="mb-8">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Envoyez un message</h3>
              <p className="text-slate-400 text-xs font-medium mt-1">Le secrétariat médical concerné prendra en charge votre demande.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* حقل الاسم الكامل للزائر */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Votre Nom complet *</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Ex: Mohamed Ben Ali"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl py-3 pl-11 pr-4 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all duration-200"
                    required
                  />
                </div>
              </div>

              {/* حقل البريد الإلكتروني */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Votre Adresse Email *</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="email"
                    placeholder="nom.prenom@exemple.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl py-3 pl-11 pr-4 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all duration-200"
                    required
                  />
                </div>
              </div>
              
              {/* حقل اختيار عيادة الطبيب المستهدف ليذهب إلى السكرتيرة */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Cabinet médical destiné *
                </label>
                <div className="relative">
                  <Stethoscope className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
                  <select
                    value={form.doctorId}
                    onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl py-3 pl-11 pr-10 text-sm font-medium text-slate-800 focus:outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all duration-200 appearance-none cursor-pointer"
                    required
                    disabled={loadingDoctors}
                  >
                    <option value="" className="text-slate-400">-- Choisir le cabinet du Dr. --</option>
                    {doctors.map((doctor) => (
                      <option key={doctor.id} value={doctor.id} className="text-slate-800">
                        Cabinet du Dr. {doctor.name} {doctor.specialty ? `(${doctor.specialty})` : ""}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-400 w-0 h-0" />
                </div>
                {loadingDoctors && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1.5 pl-1">
                    <Loader2 className="h-3 w-3 animate-spin text-teal-500" />
                    <span>Chargement des cabinets disponibles...</span>
                  </div>
                )}
              </div>

              {/* حقل نص الرسالة */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Votre Message *</label>
                <div className="relative">
                  <MessageSquare className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                  <textarea
                    rows={4}
                    placeholder="Posez votre question ou formulez votre demande ici..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl py-3 pl-11 pr-4 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all duration-200 resize-none"
                    required
                  />
                </div>
              </div>

              {/* زر الإرسال */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading || loadingDoctors}
                  className="w-full bg-gradient-to-r from-teal-500 to-sky-500 hover:from-teal-600 hover:to-sky-600 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Envoi au secrétariat...
                    </>
                  ) : (
                    <>
                      Envoyer le message 
                      <Send className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

        </div>
      </div>
    </div>
  );
}