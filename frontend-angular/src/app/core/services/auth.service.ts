import { Injectable, signal } from '@angular/core';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase.config';
import { AppUser, UserProfile } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = getAuth();

  currentUser = signal<AppUser | null>(null);
  authReady = signal(false);

  constructor() {
    onAuthStateChanged(this.auth, async (fbUser) => {
      if (!fbUser) {
        this.currentUser.set(null);
        this.authReady.set(true);
        return;
      }

      try {
        const snap = await getDoc(doc(db, 'users', fbUser.uid));
        if (snap.exists()) {
          this.currentUser.set(snap.data() as AppUser);
        } else {
          this.currentUser.set({
            uid: fbUser.uid,
            fullName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Cliente',
            email: fbUser.email || '',
            role: 'CLIENT',
            createdAt: Date.now()
          });
        }
      } catch {
        this.currentUser.set({
          uid: fbUser.uid,
          fullName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Cliente',
          email: fbUser.email || '',
          role: 'CLIENT',
          createdAt: Date.now()
        });
      } finally {
        this.authReady.set(true);
      }
    });
  }

  // Registro público: siempre asigna rol CLIENT
  async registerClient(fullName: string, email: string, password: string): Promise<void> {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    await updateProfile(cred.user, { displayName: fullName });

    const profile: UserProfile = {
      uid: cred.user.uid,
      fullName,
      email,
      role: 'CLIENT',
      createdAt: Date.now()
    };

    await setDoc(doc(db, 'users', cred.user.uid), profile);
    this.currentUser.set(profile);
  }

  // Inicio de sesión con Firebase Authentication y lectura de perfil/rol en Firestore
  async login(email: string, password: string): Promise<void> {
    const cred = await signInWithEmailAndPassword(this.auth, email, password);
    const snap = await getDoc(doc(db, 'users', cred.user.uid));
    if (snap.exists()) {
      this.currentUser.set(snap.data() as AppUser);
    }
  }

  // Cierre de sesión
  async logout(): Promise<void> {
    await signOut(this.auth);
    this.currentUser.set(null);
  }
}
