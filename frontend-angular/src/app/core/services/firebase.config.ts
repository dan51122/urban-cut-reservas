import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyD4ohTY-CdvtXb46_oq2Y2_x6XmCEipo_0",
  authDomain: "urban-cut-reservas.firebaseapp.com",
  projectId: "urban-cut-reservas",
  storageBucket: "urban-cut-reservas.firebasestorage.app",
  messagingSenderId: "538847400560",
  appId: "1:538847400560:web:03940a7f899501b27a9ab5"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
