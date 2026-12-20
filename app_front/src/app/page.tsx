"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Users,
  Stethoscope,
  FileText,
  Activity,
  ShieldCheck,
  Smartphone,
  ArrowRight,
  Check,
  Plus,
  LayoutDashboard,
  TrendingUp,
  BrainCircuit,
  CheckCircle2,
  Star,
  Heart,
  ScanFace,
  Database,
  FileSignature,
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import toast from "react-hot-toast";

interface DashboardStats {
  consultations: number;
  patients: number;
  doctors: number;
  satisfaction: number;
  weeklyActivity: { day: string; value: number }[];
}

export default function HomePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false); // سطر مصلح لمنع الـ Warning في المتصفح
  const [stats, setStats] = useState<DashboardStats>({
    consultations: 1247,
    patients: 856,
    doctors: 45,
    satisfaction: 98,
    weeklyActivity: [
      { day: "Lun", value: 28 },
      { day: "Mar", value: 32 },
      { day: "Mer", value: 35 },
      { day: "Jeu", value: 38 },
      { day: "Ven", value: 42 },
      { day: "Sam", value: 25 },
      { day: "Dim", value: 15 },
    ],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("http://localhost:3001/dashboard/public-stats");
        if (!res.ok) throw new Error();
        const data = await res.json();
        
        setStats({
          consultations: data.consultations || 0,
          patients: data.patients || 0,
          doctors: data.doctors || 0,
          satisfaction: data.satisfaction || 98,
          weeklyActivity: data.weeklyActivity || [
            { day: "Lun", value: 28 },
            { day: "Mar", value: 32 },
            { day: "Mer", value: 35 },
            { day: "Jeu", value: 38 },
            { day: "Ven", value: 42 },
            { day: "Sam", value: 25 },
            { day: "Dim", value: 15 },
          ],
        });
      } catch (error) {
        console.error("Erreur chargement statistiques", error);
      } finally {
        setLoading(false);
        setMounted(true); // الصفحة تحملت وجاهزة الآن في المتصفح
      }
    };
    fetchStats();
  }, []);

  const features = [
    { 
      icon: <ScanFace className="w-5 h-5 text-teal-600" />, 
      title: "Analyse d'Images (VLM)", 
      desc: "Classification avancée des lésions cutanées sur 7 classes pathologiques (ISIC) via l'architecture Pixtral." 
    },
    { 
      icon: <Database className="w-5 h-5 text-sky-600" />, 
      title: "Recherche Médicale RAG", 
      desc: "Extraction instantanée de guides cliniques et de recommandations fiables depuis notre base vectorielle Vectara." 
    },
    { 
      icon: <FileSignature className="w-5 h-5 text-indigo-600" />, 
      title: "Rapports Automatisés (LLM)", 
      desc: "Génération automatique de comptes-rendus médicaux structurés et personnalisés grâce au modèle Mistral Large." 
    },
    { 
      icon: <CalendarDays className="w-5 h-5 text-purple-600" />, 
      title: "Gestion du Cabinet", 
      desc: "Planification intelligente des rendez-vous et suivi rigoureux de l'historique clinique des patients." 
    },
    { 
      icon: <ShieldCheck className="w-5 h-5 text-blue-600" />, 
      title: "Sécurité & Chiffrement", 
      desc: "Souveraineté absolue et chiffrement de bout en bout de toutes les données médicales et des dossiers patients." 
    },
    { 
      icon: <Smartphone className="w-5 h-5 text-orange-600" />, 
      title: "Interface Responsive", 
      desc: "Accessibilité totale et confort visuel optimisé sur tous vos appareils (PC, Tablettes et Smartphones)." 
    },
  ];

  const valueProps = [
    { title: "Simplicité absolue", text: "Zéro installation, accessible instantanément depuis n'importe quel appareil." },
    { title: "Souveraineté des données", text: "Vos données médicales chiffrées de bout en bout en toute sécurité." },
    { title: "Optimisé par l'IA", text: "Gagnez jusqu'à 3 heures par jour sur vos tâches administratives." },
  ];

  const testimonials = [
    { text: "MedicalAI a transformé ma pratique quotidienne. Je gagne plus d'une heure par jour grâce à la gestion numérique.", author: "Dr. Amira Ben Ali", role: "Médecin Généraliste, Tunis", rating: 5 },
    { text: "Planification simplifiée, rappels automatiques efficaces. Les no-shows ont diminué de 40%.", author: "Sana Trabelsi", role: "Secrétaire Médicale, Sousse", rating: 5 },
    { text: "L'IA m'aide à explorer des pistes que j'aurais négligées. Un outil précieux au quotidien.", author: "Dr. Mehdi Karray", role: "Cardiologue, Tunis", rating: 5 },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative selection:bg-teal-500 selection:text-white pb-12">
      
      {/* ==================== HERO SECTION ==================== */}
      <section className="pt-16 pb-24 px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left Info Content */}
        <div className="lg:col-span-6 space-y-6">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-100 px-4 py-1.5 text-xs font-bold text-teal-700">
            <Plus size={12} className="animate-spin" /> Écosystème Médical Tunisie 2026
          </div>
          
          <h1 className="animate-fade-up delay-100 text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.1]">
            La gestion de votre cabinet, <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-sky-500">réinventée</span>.
          </h1>
          
          <p className="animate-fade-up delay-200 text-slate-500 text-lg max-w-xl leading-relaxed font-medium">
            MedicalAI centralise les dossiers patients, l'aide au diagnostic IA et la facturation pour les professionnels de santé exigeants en Tunisie.
          </p>
          
          <div className="animate-fade-up delay-300 pt-2 flex flex-col sm:flex-row gap-4">
            <button onClick={() => router.push("/select-role")} className="bg-gradient-to-r from-teal-500 to-sky-500 hover:from-teal-600 hover:to-sky-600 text-white font-bold py-3 px-8 rounded-full transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2">
              Démarrer gratuitement <ArrowRight size={16} />
            </button>
            <button onClick={() => router.push("/select-role")} className="bg-white border border-slate-200 hover:border-teal-300 text-slate-700 font-bold py-3 px-8 rounded-full transition-all duration-200 shadow-sm flex items-center gap-2">
              Découvrir la démo
            </button>
          </div>

          <div className="animate-fade-up delay-400 pt-6 border-t border-slate-100 flex items-center gap-8 text-slate-400 text-xs">
            <div><span className="font-bold text-slate-800 text-base block">{stats.doctors}</span> Médecins Actifs</div>
            <div className="w-px h-8 bg-slate-200" />
            <div><span className="font-bold text-slate-800 text-base block">{stats.satisfaction}%</span> Disponibilité</div>
          </div>
        </div>

        {/* Right Dashboard Technical Preview Box with Real Data */}
        <div className="lg:col-span-6 relative animate-fade-up delay-200 pt-8 pb-8">
          <div className="absolute inset-0 bg-gradient-to-tr from-teal-400 to-sky-400 rounded-[40px] blur-3xl opacity-10 glow-bg pointer-events-none" />
          
          <div className="absolute -top-2 right-4 z-20 animate-float-badge bg-white border border-slate-100 rounded-2xl px-4 py-2.5 shadow-lg flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <BrainCircuit size={14} />
            </div>
            <span className="text-xs font-bold text-slate-800 tracking-tight">IA Diagnostic</span>
          </div>

          <div className="absolute -bottom-2 -left-4 z-20 animate-slide-badge bg-white border border-slate-100 rounded-2xl p-3.5 shadow-xl flex items-center gap-3 max-w-[240px]">
            <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 size={16} strokeWidth={2.5} />
            </div>
            <div className="leading-tight">
              <p className="text-xs font-bold text-slate-800">Ordonnance envoyée</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Patient: +{stats.patients}</p>
            </div>
          </div>

          <div className="bg-white rounded-[32px] shadow-2xl border border-slate-200/90 relative overflow-hidden aspect-[4/3] flex flex-col">
            
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 bg-slate-50/60">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="text-[11px] font-medium text-slate-500 tracking-tight">
                Tableau de bord — MedicalAI
              </div>
              <div className="w-4" />
            </div>

            <div className="flex flex-1 overflow-hidden">
              
              <div className="w-14 border-r border-slate-100 flex flex-col items-center py-4 gap-5 bg-slate-50/30">
                <div className="w-8 h-8 rounded-lg bg-teal-500 text-white flex items-center justify-center shadow-xs"><LayoutDashboard size={16} /></div>
                <div className="w-8 h-8 rounded-lg text-slate-400 flex items-center justify-center hover:bg-slate-100"><Users size={16} /></div>
                <div className="w-8 h-8 rounded-lg text-slate-400 flex items-center justify-center hover:bg-slate-100"><FileText size={16} /></div>
              </div>

              <div className="flex-1 p-5 flex flex-col justify-between space-y-4 bg-white overflow-y-auto">
                
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-slate-50/80 border border-slate-100 p-3 rounded-xl">
                    <p className="text-slate-400 text-[9px] uppercase font-bold tracking-wider">Patients</p>
                    <p className="text-lg font-black text-slate-800 mt-0.5">{stats.patients}</p>
                    <span className="text-[8px] text-emerald-500 font-bold block mt-1">↑ 12% ce mois</span>
                  </div>
                  <div className="bg-slate-50/80 border border-slate-100 p-3 rounded-xl">
                    <p className="text-slate-400 text-[9px] uppercase font-bold tracking-wider">Consultations</p>
                    <p className="text-lg font-black text-sky-500 mt-0.5">{stats.consultations}</p>
                    <p className="text-[9px] text-slate-400 font-medium">Total général</p>
                  </div>
                  <div className="bg-slate-50/80 border border-slate-100 p-3 rounded-xl">
                    <p className="text-slate-400 text-[9px] uppercase font-bold tracking-wider">Satisfaction</p>
                    <p className="text-lg font-black text-teal-500 mt-0.5">{stats.satisfaction}%</p>
                    <span className="inline-flex h-1.5 w-1.5 rounded-full bg-teal-500 animate-pulse mt-2" />
                  </div>
                </div>

                {/* الحاوية المصلّحة مع الـ mounted لحل الـ Warning نهائياً */}
                <div className="border border-slate-100 rounded-xl p-3 bg-slate-50/30 space-y-2">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-slate-700 flex items-center gap-1"><TrendingUp size={12} className="text-teal-500" /> Activité du Cabinet</span>
                    <span className="text-slate-400">7 derniers jours</span>
                  </div>
                  <div className="h-24 w-full min-h-[96px]">
                    {mounted && (
                      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <LineChart data={stats.weeklyActivity}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="day" tick={{ fontSize: 8 }} stroke="#94a3b8" />
                          <YAxis hide />
                          <Tooltip />
                          <Line type="monotone" dataKey="value" stroke="#14b8a6" strokeWidth={2} dot={{ r: 3, fill: "#14b8a6" }} />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                <div className="space-y-2 text-[11px]">
                  <div className="flex items-center justify-between p-2 bg-slate-50/60 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span className="font-bold text-slate-800">Consultations</span>
                    </div>
                    <span className="text-slate-400 text-[10px]">{stats.consultations} ce mois</span>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-slate-50/60 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                      <span className="font-bold text-slate-800">Médecins actifs</span>
                    </div>
                    <span className="text-slate-400 text-[10px]">{stats.doctors} praticiens</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ==================== CORE VALUES ==================== */}
      <section className="bg-white py-16 border-t border-b border-slate-100 animate-fade-up">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          {valueProps.map((val, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center">
                <Check size={14} strokeWidth={3} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 mb-1">{val.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{val.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== HOW IT WORKS SECTION ==================== */}
      <section id="how-it-works" className="py-24 max-w-7xl mx-auto px-6 animate-fade-up">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <h2 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">Conçu pour chaque utilisateur</h2>
          <p className="text-slate-500 text-base">Médecin, secrétaire ou patient, MedicalAI s'adaptet à vos besoins.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { role: "Médecin", icon: <Stethoscope className="w-8 h-8" />, features: ["Consultations", "Ordonnances numériques", "Examens cliniques", "IA diagnostique"], color: "bg-teal-100 text-teal-600" },
            { role: "Secrétaire médical", icon: <CalendarDays className="w-8 h-8" />, features: ["Planification RDV", "Inscription patients", "Gestion documents", "Tableau de bord"], color: "bg-blue-100 text-blue-600" },
            { role: "Patient", icon: <Users className="w-8 h-8" />, features: ["Historique médical", "Prise de RDV", "Téléchargement docs", "Messagerie sécurisée"], color: "bg-emerald-100 text-emerald-600" },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <div className={`mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full ${item.color} shadow-md`}>
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">{item.role}</h3>
              <ul className="space-y-2 text-left">
                {item.features.map((feat, j) => (
                  <li key={j} className="flex items-center gap-2 text-slate-600 text-sm"><CheckCircle2 className="h-4 w-4 text-teal-500" /> {feat}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== TESTIMONIALS SECTION ==================== */}
      <section id="testimonials" className="py-24 bg-gradient-to-br from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">Ils nous font confiance</h2>
            <p className="text-slate-500 text-base">Professionnels de santé à travers la Tunisie.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 hover:shadow-lg transition-all duration-300">
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, j) => <Star key={j} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)}
                </div>
                <p className="text-slate-600 italic mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center">
                    <Heart size={16} className="text-teal-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{t.author}</p>
                    <p className="text-sm text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== EXPLORE SERVICES GRID ==================== */}
      <section className="py-24 max-w-7xl mx-auto px-6 animate-fade-up">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <h2 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">Une solution complète pour votre spécialité</h2>
          <p className="text-slate-500 text-base">Découvrez comment nos modules intelligents s'adaptent à votre routine clinique.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 hover:shadow-lg transition-all duration-300 hover:border-teal-200 group flex flex-col">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 border border-slate-100 group-hover:bg-teal-50 group-hover:border-teal-100 transition-colors">
                {f.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2 tracking-tight">{f.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed mb-6">{f.desc}</p>
              <button onClick={() => router.push("/select-role")} className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1 mt-auto">
                En savoir plus et tester <ArrowRight size={12} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== CTA SECTION ==================== */}
      <section className="py-16 max-w-5xl mx-auto px-6 text-center animate-fade-up">
        <div className="bg-white border border-slate-100 rounded-[32px] p-12 md:p-16 relative overflow-hidden shadow-xl shadow-slate-100">
          <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 blur-[80px] rounded-full pointer-events-none" />
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 mb-4">Prêt à moderniser votre pratique ?</h2>
          <p className="text-slate-500 text-base max-w-lg mx-auto mb-8">Rejoignez la nouvelle génération de praticiens connectés en Tunisie avec MedicalAI.</p>
          <button onClick={() => router.push("/select-role")} className="bg-gradient-to-r from-teal-500 to-sky-500 hover:from-teal-600 hover:to-sky-600 text-white font-bold py-4 px-10 rounded-full transition-all duration-200 shadow-md hover:shadow-lg inline-flex items-center gap-2">
            Créer un compte MedicalAI <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}