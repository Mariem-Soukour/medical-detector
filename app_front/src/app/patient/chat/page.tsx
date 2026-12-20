"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Send, User, Search, Stethoscope } from "lucide-react";
import toast from "react-hot-toast";

interface Doctor {
  id: string;
  user: {
    id: string;
    email: string;
    profile: { firstName: string; lastName: string; specialty?: string };
  };
}

interface Message {
  id: string;
  content: string;
  createdAt: string;
  senderId: string;
  receiverId: string;
}

export default function PatientChat() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchDoctors(token);
  }, []);

  const fetchDoctors = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/patients/my-doctors", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      const doctorsArray = Array.isArray(data) ? data : [];
      setDoctors(doctorsArray);
      setFilteredDoctors(doctorsArray);
    } catch {
      toast.error("Erreur de chargement des médecins");
      setDoctors([]);
      setFilteredDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (doctorUserId: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/chat/conversation/${doctorUserId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Erreur de chargement des messages");
    }
  };

  useEffect(() => {
    if (selectedDoctor) {
      fetchMessages(selectedDoctor.user.id);
      const interval = setInterval(() => fetchMessages(selectedDoctor.user.id), 5000);
      return () => clearInterval(interval);
    }
  }, [selectedDoctor]);

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setFilteredDoctors(doctors);
      return;
    }
    const q = searchQuery.toLowerCase();
    setFilteredDoctors(
      doctors.filter(
        (d) =>
          d.user.profile.firstName?.toLowerCase().includes(q) ||
          d.user.profile.lastName?.toLowerCase().includes(q) ||
          d.user.profile.specialty?.toLowerCase().includes(q)
      )
    );
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedDoctor) return;
    setSending(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:3001/chat/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          receiverId: selectedDoctor.user.id,
          content: newMessage.trim(),
        }),
      });
      if (!res.ok) throw new Error();
      const sentMessage = await res.json();
      setMessages((prev) => [...prev, sentMessage]);
      setNewMessage("");
    } catch {
      toast.error("Erreur d'envoi du message");
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="text-center py-10">Chargement de vos médecins...</div>;

  if (doctors.length === 0) {
    return (
      <div className="h-[calc(100vh-100px)] flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-xl shadow-sm">
          <Stethoscope className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Aucun médecin assigné</h3>
          <p className="text-gray-500 mb-4">
            Vous n'avez pas encore de médecin traitant. Prenez un rendez-vous pour être assigné à un médecin.
          </p>
          <button
            onClick={() => router.push("/patient/appointments")}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
          >
            Prendre un rendez-vous
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-100px)] flex">
      {/* Sidebar gauche - Liste des médecins */}
      <div className="w-80 border-r bg-white rounded-l-xl shadow-sm flex flex-col">
        <div className="p-3 border-b">
          <h3 className="font-semibold text-gray-700 mb-2">Mes médecins</h3>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Rechercher un médecin..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1 p-2 border rounded-lg text-sm"
            />
            <button onClick={handleSearch} className="bg-blue-600 text-white p-2 rounded-lg">
              <Search size={16} />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredDoctors.map((doctor) => (
            <div
              key={doctor.id}
              onClick={() => setSelectedDoctor(doctor)}
              className={`p-3 cursor-pointer hover:bg-gray-50 flex items-center gap-3 border-b ${
                selectedDoctor?.id === doctor.id ? "bg-blue-50" : ""
              }`}
            >
              <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                <Stethoscope size={18} className="text-teal-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">
                  Dr. {doctor.user.profile.firstName} {doctor.user.profile.lastName}
                </p>
                <p className="text-xs text-gray-500">
                  {doctor.user.profile.specialty || "Médecin généraliste"}
                </p>
              </div>
            </div>
          ))}
          {filteredDoctors.length === 0 && (
            <div className="p-4 text-center text-gray-500">
              Aucun médecin trouvé
            </div>
          )}
        </div>
      </div>

      {/* Zone de chat à droite */}
      <div className="flex-1 bg-white rounded-r-xl shadow-sm flex flex-col">
        {selectedDoctor ? (
          <>
            {/* En-tête du chat */}
            <div className="p-4 border-b bg-gray-50 flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                <Stethoscope size={18} className="text-teal-600" />
              </div>
              <div>
                <p className="font-semibold">
                  Dr. {selectedDoctor.user.profile.firstName} {selectedDoctor.user.profile.lastName}
                </p>
                <p className="text-xs text-gray-500">
                  {selectedDoctor.user.profile.specialty || "Médecin généraliste"}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="text-center text-gray-400 py-10">
                  <p>Aucun message</p>
                  <p className="text-sm">Envoyez un message à votre médecin pour commencer la conversation</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.senderId === currentUser.id ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[70%] p-3 rounded-lg ${
                        msg.senderId === currentUser.id
                          ? "bg-teal-600 text-white"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      <p className="break-words">{msg.content}</p>
                      <p className={`text-xs mt-1 ${msg.senderId === currentUser.id ? "text-teal-100" : "text-gray-400"}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Zone d'envoi de message */}
            <div className="p-3 border-t flex gap-2 bg-white">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Écrivez votre message..."
                className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
              />
              <button
                onClick={sendMessage}
                disabled={sending || !newMessage.trim()}
                className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 disabled:opacity-50 transition"
              >
                <Send size={18} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <Stethoscope size={48} className="mb-4 opacity-50" />
            <p className="text-lg">Sélectionnez un médecin</p>
            <p className="text-sm">Choisissez un médecin dans la liste pour commencer à discuter</p>
          </div>
        )}
      </div>
    </div>
  );
}