"use client";

import { auth, provider } from "../firebase"; // Исправили путь здесь
import { signInWithPopup } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      console.log("Пользователь вошел:", result.user.displayName);
      router.push("/chat");
    } catch (error) {
      console.error("Ошибка входа:", error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4">
      <h1 className="text-4xl font-bold mb-8 italic">Social Network</h1>
      <p className="text-gray-400 mb-8 text-center max-w-sm">
        Добро пожаловать. Используйте Google аккаунт для входа в чат.
      </p>
      
      <button
        onClick={handleLogin}
        className="flex items-center gap-3 bg-white text-black px-8 py-4 rounded-lg font-bold hover:bg-gray-200 transition-all active:scale-95"
      >
        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="G" className="w-5 h-5" />
        ВОЙТИ ЧЕРЕЗ GOOGLE
      </button>
    </div>
  );
}