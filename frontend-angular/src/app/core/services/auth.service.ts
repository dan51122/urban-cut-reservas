import { Injectable, signal } from '@angular/core';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase.config';
import { AppUser } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<AppUser | null>(null);
  authReady = signal<boolean>(false);

  constructor() {
    onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const snap = await getDoc(doc(db, 'users', fbUser.uid));
        if (snap.exists()) {
          this.currentUser.set(snap.data() as AppUser);
        } else {
          this.currentUser.set({ uid: fbUser.uid, fullName: fbUser.email || 'Usuario', email: fbUser.email || '', role: 'CLIENT' });
        }
      } else {
        this.currentUser.set(null);
      }
      this.authReady.set(true);
    });
  }

  async register(fullName: string, email: string, password: string): Promise<void> {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const profile: AppUser = { uid: cred.user.uid, fullName, email, role: 'CLIENT' };
    await setDoc(doc(db, 'users', cred.user.uid), { ...profile, createdAt: Date.now() });
    this.currentUser.set(profile);
  }

  async login(email: string, password: string): Promise<void> {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const snap = await getDoc(doc(db, 'users', cred.user.uid));
    if (snap.exists()) this.currentUser.set(snap.data() as AppUser);
  }

  async logout(): Promise<void> {
    await signOut(auth);
    this.currentUser.set(null);
  }
}
