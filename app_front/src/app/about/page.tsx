"use client";

import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">À propos de MedicalAI</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Une plateforme innovante qui révolutionne la gestion médicale grâce à l'intelligence artificielle
          </p>
        </div>

        <div className="bg-white rounded-xl p-8 mb-8 shadow-md">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Notre mission</h2>
          <p className="text-gray-600 leading-relaxed">
            MedicalAI a pour mission de faciliter la gestion médicale en offrant une plateforme
            complète et intuitive qui connecte patients, médecins et secrétaires. Nous utilisons
            l'intelligence artificielle pour aider les médecins dans leurs diagnostics et assurer
            un suivi personnalisé des patients.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl p-8 shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Technologies utilisées</h2>
            <ul className="space-y-2 text-gray-600">
              <li>• Next.js - Frontend moderne et performant</li>
              <li>• NestJS - Backend robuste et modulaire</li>
              <li>• PostgreSQL - Base de données relationnelle</li>
              <li>• Prisma - ORM TypeScript</li>
              <li>• TensorFlow - Intelligence artificielle</li>
              <li>• Tailwind CSS - Interface utilisateur élégante</li>
            </ul>
          </div>
          <div className="bg-white rounded-xl p-8 shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Pourquoi nous choisir ?</h2>
            <ul className="space-y-2 text-gray-600">
              <li>✓ Suivi médical personnalisé</li>
              <li>✓ Rendez-vous en ligne</li>
              <li>✓ Dossier médical numérique</li>
              <li>✓ Analyse d'images par IA</li>
              <li>✓ Notifications en temps réel</li>
              <li>✓ Sécurité des données</li>
            </ul>
          </div>
        </div>

        <div className="text-center mt-8">
          <Link href="/" className="text-teal-600 hover:underline">
            ← Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
}