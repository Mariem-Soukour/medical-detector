"use client";

import { useRouter } from "next/navigation";
import { Stethoscope, User, Briefcase, ChevronRight } from "lucide-react";

export default function SelectRolePage() {
  const router = useRouter();

  const roles = [
    {
      key: "PATIENT",
      title: "Patient",
      description: "Consultez votre dossier médical, prenez rendez-vous et échangez avec votre médecin.",
      icon: <User className="w-8 h-8" />,
      gradient: "from-blue-500 to-blue-700",
    },
    {
      key: "DOCTOR",
      title: "Médecin",
      description: "Gérez vos patients, vos rendez-vous et utilisez l'IA pour vous aider au diagnostic.",
      icon: <Stethoscope className="w-8 h-8" />,
      gradient: "from-emerald-500 to-teal-700",
    },
    {
      key: "SECRETARY",
      title: "Secrétaire",
      description: "Gérez les rendez-vous, les patients et assistez les médecins au quotidien.",
      icon: <Briefcase className="w-8 h-8" />,
      gradient: "from-purple-500 to-violet-700",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-5xl w-full py-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-800">Bienvenue sur MedicalAI</h1>
          <p className="mt-2 text-gray-500">Choisissez votre profil pour commencer</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {roles.map((role) => (
            <div
              key={role.key}
              onClick={() => router.push(`/login?role=${role.key}`)}
              className="card p-8 text-center cursor-pointer hover:shadow-xl transition-all group"
            >
              <div
                className={`inline-flex p-5 rounded-full bg-gradient-to-br ${role.gradient} text-white mb-6 group-hover:scale-110 transition-transform`}
              >
                {role.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{role.title}</h3>
              <p className="text-sm text-gray-500 mb-4">{role.description}</p>
              <span className="inline-flex items-center text-blue-600 font-medium text-sm group-hover:underline">
                Se connecter <ChevronRight size={16} className="ml-1" />
              </span>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-gray-400 mt-8">
          Vous n'avez pas encore de compte ? L'inscription se fait directement sur la page de connexion.
        </p>
      </div>
    </div>
  );
}