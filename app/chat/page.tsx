"use client";

import React, { useState, useEffect } from "react";
import { auth, db } from "@/firebase"; 
import { useRouter } from "next/navigation";
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp 
} from "firebase/firestore";

export default function ChatPage() {
  const [activeTab, setActiveTab] = useState("general");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [userName, setUserName] = useState("");
  const router = useRouter();

  // 1. Инициализация имени пользователя
  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      setUserName(user.displayName || "User_" + user.uid.slice(0, 4));
    }
  }, []);

  // 2. СЛУШАЕМ СООБЩЕНИЯ (Только для текущей комнаты)
  useEffect(() => {
    // Создаем запрос: фильтруем по комнате И сортируем по времени
    const q = query(
      collection(db, "messages"),
      where("room", "==", activeTab),
      orderBy("createdAt", "asc")
    );

    // Подписываемся на обновления в реальном времени
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(docs);
    }, (error) => {
      console.error("Ошибка индекса или доступа:", error);
    });

    // Отписываемся при смене комнаты или закрытии страницы
    return () => unsubscribe();
  }, [activeTab]);

  // 3. ОТПРАВКА СООБЩЕНИЯ
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() === "" || !auth.currentUser) return;

    try {
      await addDoc(collection(db, "messages"), {
        text: message,
        createdAt: serverTimestamp(),
        user: userName,
        userId: auth.currentUser.uid,
        room: activeTab, // Строго привязываем к текущей вкладке
      });
      setMessage(""); // Очищаем поле
    } catch (err) {
      console.error("Ошибка отправки:", err);
    }
  };

  const handleLogout = () => {
    auth.signOut();
    router.push("/");
  };

  return (
    <div className="flex h-screen bg-black text-white font-sans selection:bg-white selection:text-black">
      {/* Sidebar */}
      <div className="w-64 border-r border-gray-800 flex flex-col bg-[#050505]">
        <div className="p-6 border-b border-gray-800 font-bold text-xl tracking-tighter italic">
          MY NETWORK
        </div>
        
        <div className="flex-1 py-4">
          {["general", "random", "chatting"].map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setMessages([]); // Очищаем экран при переходе, чтобы не было "прыжка" старых сообщений
                setActiveTab(tab);
              }}
              className={`w-full text-left px-6 py-3 transition-all duration-200 ${
                activeTab === tab 
                ? "bg-white text-black font-bold" 
                : "text-gray-500 hover:text-gray-300 hover:bg-gray-900"
              }`}
            >
              # {tab.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Profile/Settings Block */}
        <div className="p-4 border-t border-gray-800 bg-black">
          <div className="mb-3">
            <label className="text-[10px] text-gray-500 uppercase font-bold">Your ID</label>
            <p className="text-[10px] font-mono text-gray-400 truncate">{auth.currentUser?.uid}</p>
          </div>
          <div className="mb-4">
            <label className="text-[10px] text-gray-500 uppercase font-bold">Display Name</label>
            <input 
              value={userName} 
              onChange={(e) => setUserName(e.target.value)}
              className="bg-transparent border border-gray-800 rounded-md px-2 py-1.5 text-sm w-full outline-none focus:border-white transition-colors"
              placeholder="Nickname..."
            />
          </div>
          <button 
            onClick={handleLogout}
            className="w-full py-2 text-xs font-bold text-red-500 border border-red-900/30 rounded hover:bg-red-500 hover:text-white transition-all"
          >
            LOGOUT
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-black">
        {/* Header */}
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-black/50 backdrop-blur-md">
          <span className="font-black text-xl">/ {activeTab.toUpperCase()}</span>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Live</span>
          </div>
        </div>

        {/* Messages List */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 scrollbar-hide">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-gray-800 font-bold uppercase tracking-[0.2em]">
              No messages in #{activeTab}
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex items-baseline gap-3 mb-1">
                  <span className="font-black text-sm tracking-tight text-white">{msg.user}</span>
                  <span className="text-[9px] text-gray-600 font-mono">
                    {msg.createdAt?.toDate() 
                      ? msg.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                      : "sending..."}
                  </span>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed max-w-2xl border-l border-gray-800 pl-3">
                  {msg.text}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={sendMessage} className="p-6 bg-gradient-to-t from-black to-transparent">
          <div className="flex gap-2 max-w-5xl mx-auto bg-[#0a0a0a] rounded-2xl p-2 border border-gray-800 focus-within:border-white transition-all shadow-2xl">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Message #${activeTab}...`}
              className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-white placeholder:text-gray-700"
            />
            <button 
              type="submit" 
              className="bg-white text-black px-8 py-2 rounded-xl font-black text-xs hover:bg-gray-200 active:scale-95 transition-all"
            >
              SEND
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}