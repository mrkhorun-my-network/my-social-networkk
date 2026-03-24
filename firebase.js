import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ТВОИ ДАННЫЕ ИЗ КОНСОЛИ (вставь свои вместо этих примеров):
const firebaseConfig = {
  apiKey: "AIzaSyC849MHFxr1X-lkHm2J8YyQAv9a8JbewPs",
  authDomain: "my-social-app-3c32a.firebaseapp.com",
  projectId: "my-social-app-3c32a",
  storageBucket: "my-social-app-3c32a.firebasestorage.app",
  messagingSenderId: "32530151205",
  appId: "1:32530151205:web:d47f38861d42037981cccc"
};

// Инициализация
const app = initializeApp(firebaseConfig);

// Экспорт инструментов для использования в других файлах
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);