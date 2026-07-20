/* ============================================================
   Campeonato Rei Pelé Curitiba
   Configuração do Firebase Firestore
   ============================================================ */

// Firebase v10 via CDN (module)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import {
  getFirestore, collection, doc, getDocs, getDoc, setDoc, addDoc,
  updateDoc, deleteDoc, onSnapshot, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDw1hxy0JR9vD0_n0LcGdemz5Iraphrmjk",
  authDomain: "campeonato-rei-pele-site.firebaseapp.com",
  projectId: "campeonato-rei-pele-site",
  storageBucket: "campeonato-rei-pele-site.firebasestorage.app",
  messagingSenderId: "1054113178273",
  appId: "1:1054113178273:web:81186061251f5dfeb586e0"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Expõe globalmente para uso em scripts non-module
window.FB = {
  app, db,
  collection, doc, getDocs, getDoc, setDoc, addDoc,
  updateDoc, deleteDoc, onSnapshot, query, orderBy, serverTimestamp
};

// Dispara evento quando o Firebase está pronto
window.dispatchEvent(new CustomEvent('firebase-ready'));
console.log('%c🔥 Firebase conectado — Rei Pelé Curitiba', 'color:#d4af37;font-weight:bold;');
