"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  const hiddenRoutes = ["/dashboard", "/patient", "/doctor", "/secretary"];

  if (hiddenRoutes.some(route => pathname.startsWith(route))) {
    return null;
  }

  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="container mx-auto px-4">

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          <div>
            <h3 className="text-xl font-bold mb-4">MedicalAI</h3>
            <p className="text-gray-400">
              Plateforme de gestion médicale avec intelligence artificielle
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Liens</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/">Accueil</Link></li>
              <li><Link href="/about">À propos</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Espaces</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/select-role?role=PATIENT">Patient</Link></li>
              <li><Link href="/select-role?role=DOCTOR">Médecin</Link></li>
              <li><Link href="/select-role?role=SECRETARY">Secrétaire</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <p className="text-gray-400">contact@medicalai.com</p>
          </div>

        </div>
      </div>
    </footer>
  );
}