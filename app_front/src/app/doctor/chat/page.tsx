"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Send, User, Search } from "lucide-react";
import toast from "react-hot-toast";

interface Patient {
  id: string;
  user: {
    id: string;
    email: string;
    profile: { firstName: string; lastName: string };
  };
}

interface Message {
  id: string;
  content: string;
  createdAt: string;
  senderId: string;
  receiverId: string;
}

export default function DoctorChat() {
  const router = useRouter();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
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
    fetchPatients(token);
  }, []);

  const fetchPatients = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/doctors/patients", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      const patientsArray = Array.isArray(data) ? data : [];
      setPatients(patientsArray);
      setFilteredPatients(patientsArray);
    } catch {
      toast.error("Erreur de chargement des patients");
      setPatients([]);
      setFilteredPatients([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (patientUserId: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3001/chat/conversation/${patientUserId}`, {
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
    if (selectedPatient) {
      fetchMessages(selectedPatient.user.id);
      const interval = setInterval(() => fetchMessages(selectedPatient.user.id), 5000);
      return () => clearInterval(interval);
    }
  }, [selectedPatient]);

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setFilteredPatients(patients);
      return;
    }
    const q = searchQuery.toLowerCase();
    setFilteredPatients(
      patients.filter(
        (p) =>
          p.user.profile.firstName?.toLowerCase().includes(q) ||
          p.user.profile.lastName?.toLowerCase().includes(q)
      )
    );
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedPatient) return;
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
          receiverId: selectedPatient.user.id,
          content: newMessage.trim(),
        }),
      });
      if (!res.ok) throw new Error();
      const sentMessage = await res.json();
      setMessages((prev) => [...prev, sentMessage]);
      setNewMessage("");
    } catch {
      toast.error("Erreur d'envoi");
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="text-center py-10">Chargement...</div>;

  return (
    <div className="h-[calc(100vh-100px)] flex">
      <div className="w-80 border-r bg-white rounded-l-xl shadow-sm flex flex-col">
        <div className="p-3 border-b">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Rechercher un patient..."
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
          {filteredPatients.map((patient) => (
            <div
              key={patient.id}
              onClick={() => setSelectedPatient(patient)}
              className={`p-3 cursor-pointer hover:bg-gray-50 flex items-center gap-3 ${
                selectedPatient?.id === patient.id ? "bg-blue-50" : ""
              }`}
            >
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <User size={18} className="text-blue-600" />
              </div>
              <div>
                <p className="font-medium">
                  {patient.user.profile.firstName} {patient.user.profile.lastName}
                </p>
                <p className="text-xs text-gray-500">{patient.user.email}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 bg-white rounded-r-xl shadow-sm flex flex-col">
        {selectedPatient ? (
          <>
            <div className="p-4 border-b bg-gray-50">
              <p className="font-semibold">
                Conversation avec {selectedPatient.user.profile.firstName}{" "}
                {selectedPatient.user.profile.lastName}
              </p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.senderId === currentUser.id ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[70%] p-3 rounded-lg ${
                      msg.senderId === currentUser.id
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    <p>{msg.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {new Date(msg.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Écrivez votre message..."
                className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={sendMessage}
                disabled={sending}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Sélectionnez un patient pour commencer la conversation
          </div>
        )}
      </div>
    </div>
  );
}