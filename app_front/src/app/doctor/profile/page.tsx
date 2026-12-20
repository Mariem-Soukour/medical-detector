"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Stethoscope,
  Briefcase,
  Edit,
  Save,
  X,
  Lock,
} from "lucide-react";
import toast from "react-hot-toast";

interface UserType {
  email: string;
  role: "PATIENT" | "DOCTOR" | "SECRETARY";
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserType | null>(null);
  const [profile, setProfile] = useState<any>({});
  const [roleInfo, setRoleInfo] = useState<any>({});
  const [loading, setLoading] = useState(true);

  // États pour l'édition
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    phone: "",
    address: "",
    email: "",
    dateOfBirth: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  // États pour le changement de mot de passe
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }
    fetchProfile(token);
  }, []);

  const fetchProfile = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/users/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setUser(data);
      setProfile(data.profile || {});
      setRoleInfo(data.roleInfo || {});
      // Pré-remplir le formulaire d'édition
      setEditForm({
        phone: data.profile?.phone || "",
        address: data.profile?.address || "",
        email: data.email || "",
        dateOfBirth: data.profile?.dateOfBirth
          ? new Date(data.profile.dateOfBirth).toISOString().split("T")[0]
          : "",
      });
    } catch {
      toast.error("Erreur lors du chargement du profil");
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmit = async () => {
    setIsSaving(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:3001/users/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          phone: editForm.phone,
          address: editForm.address,
          email: editForm.email,
          dateOfBirth: editForm.dateOfBirth || undefined,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Profil mis à jour avec succès");
      setIsEditing(false);
      // Recharger les données
      await fetchProfile(token!);
    } catch (err) {
      toast.error("Erreur lors de la mise à jour");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("Les nouveaux mots de passe ne correspondent pas");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    setIsChangingPassword(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:3001/patients/profile/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Erreur");
      }
      toast.success("Mot de passe modifié avec succès");
      setShowPasswordForm(false);
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      toast.error(err.message || "Erreur lors du changement de mot de passe");
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (loading) return <div className="text-center py-20">Chargement...</div>;
  if (!user) return <div className="text-center py-20">Profil introuvable</div>;

  const roleLabels = {
    PATIENT: "Patient",
    DOCTOR: "Médecin",
    SECRETARY: "Secrétaire",
  };

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => router.push("/doctor")}
        className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6"
      >
        <ArrowLeft size={18} />
        Retour au dashboard
      </button>

      <div className="bg-white rounded-2xl shadow overflow-hidden">
        {/* HEADER avec avatar et rôle */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-4 rounded-full">
              {user.role === "PATIENT" && <User />}
              {user.role === "DOCTOR" && <Stethoscope />}
              {user.role === "SECRETARY" && <Briefcase />}
            </div>
            <div>
              <h1 className="text-xl font-bold">
                {profile.firstName || "—"} {profile.lastName || ""}
              </h1>
              <p>{roleLabels[user.role]}</p>
            </div>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition"
          >
            <Edit size={16} />
            {isEditing ? "Annuler" : "Modifier"}
          </button>
        </div>

        {/* CORPS DU PROFIL */}
        <div className="p-6 space-y-6">
          {isEditing ? (
            // Formulaire d'édition
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Téléphone</label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Adresse</label>
                <input
                  type="text"
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date de naissance</label>
                <input
                  type="date"
                  value={editForm.dateOfBirth}
                  onChange={(e) => setEditForm({ ...editForm, dateOfBirth: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleEditSubmit}
                  disabled={isSaving}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  <Save size={16} />
                  {isSaving ? "Enregistrement..." : "Enregistrer"}
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex items-center gap-2 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300"
                >
                  <X size={16} />
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            // Affichage normal
            <>
              <div className="grid md:grid-cols-2 gap-4">
                <Info label="Email" value={user.email} icon={<Mail size={14} />} />
                <Info label="Téléphone" value={profile.phone} icon={<Phone size={14} />} />
                <Info
                  label="Date de naissance"
                  value={
                    profile.dateOfBirth
                      ? new Date(profile.dateOfBirth).toLocaleDateString()
                      : null
                  }
                  icon={<Calendar size={14} />}
                />
                <Info label="Adresse" value={profile.address} icon={<MapPin size={14} />} />
              </div>

              {user.role === "PATIENT" && (
                <div>
                  <h2 className="font-semibold mb-2">Infos médicales</h2>
                  <div className="bg-gray-50 p-3 rounded">
                    <p>Médecin traitant : {roleInfo?.doctorName || "—"}</p>
                    <p>ID Patient : {roleInfo?.patientId || "—"}</p>
                  </div>
                </div>
              )}

              {user.role === "DOCTOR" && (
                <div>
                  <h2 className="font-semibold mb-2">Informations professionnelles</h2>
                  <div className="bg-gray-50 p-3 rounded">
                    <p>Spécialité : {roleInfo?.specialty || "—"}</p>
                    <p>ID Médecin : {roleInfo?.doctorId || "—"}</p>
                  </div>
                </div>
              )}

              {user.role === "SECRETARY" && (
                <div>
                  <h2 className="font-semibold mb-2">Informations professionnelles</h2>
                  <div className="bg-gray-50 p-3 rounded">
                    <p>ID Secrétaire : {roleInfo?.secretaryId || "—"}</p>
                    <p>Médecin rattaché : {roleInfo?.doctorName || "—"}</p>
                  </div>
                </div>
              )}

              {/* Bouton pour changer le mot de passe */}
              <div className="border-t pt-4">
                <button
                  onClick={() => setShowPasswordForm(!showPasswordForm)}
                  className="flex items-center gap-2 text-red-600 hover:text-red-700"
                >
                  <Lock size={16} />
                  Changer mon mot de passe
                </button>
              </div>
            </>
          )}

          {/* Formulaire de changement de mot de passe (toggle) */}
          {showPasswordForm && !isEditing && (
            <div className="mt-4 p-4 border rounded-lg bg-gray-50">
              <h3 className="font-semibold mb-3">Changer le mot de passe</h3>
              <div className="space-y-3">
                <input
                  type="password"
                  placeholder="Mot de passe actuel"
                  value={passwordData.currentPassword}
                  onChange={(e) =>
                    setPasswordData({ ...passwordData, currentPassword: e.target.value })
                  }
                  className="w-full p-2 border rounded-lg"
                />
                <input
                  type="password"
                  placeholder="Nouveau mot de passe"
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    setPasswordData({ ...passwordData, newPassword: e.target.value })
                  }
                  className="w-full p-2 border rounded-lg"
                />
                <input
                  type="password"
                  placeholder="Confirmer le nouveau mot de passe"
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                  }
                  className="w-full p-2 border rounded-lg"
                />
                <div className="flex gap-3">
                  <button
                    onClick={handlePasswordChange}
                    disabled={isChangingPassword}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isChangingPassword ? "Changement..." : "Valider"}
                  </button>
                  <button
                    onClick={() => setShowPasswordForm(false)}
                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value, icon }: any) {
  return (
    <div className="bg-gray-50 p-3 rounded">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="flex items-center gap-1 font-medium">
        {icon} {value || "—"}
      </p>
    </div>
  );
}