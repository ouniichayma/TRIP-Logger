import { Injectable } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  sendEmailVerification
} from 'firebase/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();

  constructor(private auth: Auth, private router: Router, private firestore: Firestore) {
    // observe l'état d'auth (login/logout)
    onAuthStateChanged(this.auth, user => {
      this.userSubject.next(user);
    });
  }
/*
  // ✅ Enregistrement avec rôle et approbation
  async register(email: string, password: string, role: 'user' | 'admin', displayName?: string) {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);

    const userData = {
      uid: cred.user.uid,
      email,
      displayName: displayName || '',
      role,
      approved: role === 'user' ? true : false, // auto validé si user
      createdAt: new Date()
    };

    // Sauvegarde dans Firestore
    await setDoc(doc(this.firestore, 'users', cred.user.uid), userData);
    await sendEmailVerification(cred.user); // 💌 Envoi du mail de vérification

    return cred.user;
  }

*/









async register(
  email: string,
  password: string,
  role: 'user' | 'admin',
  displayName?: string
) {
  // Création du compte Firebase Auth
  const cred = await createUserWithEmailAndPassword(this.auth, email, password);

  // Définition des données de l'utilisateur
  const userData = {
    uid: cred.user.uid,
    email,
    displayName: displayName || '',
    role,
    approved: role === 'user' ? true : false, // ✅ admin non approuvé automatiquement
    createdAt: new Date()
  };

  // Sauvegarde dans Firestore
  await setDoc(doc(this.firestore, 'users', cred.user.uid), userData);

  // Envoi du mail de vérification uniquement pour les users
  if (role === 'user') {
    await sendEmailVerification(cred.user);
  }

  return cred.user;
}














/*

  // ✅ Connexion avec vérification du statut "approved"
  async login(email: string, password: string) {
    const cred = await signInWithEmailAndPassword(this.auth, email, password);

    if (!cred.user.emailVerified) {
      throw new Error('Email non vérifié. Vérifie ta boîte mail avant de te connecter.');
    }

    const userRef = doc(this.firestore, `users/${cred.user.uid}`);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      throw new Error('Utilisateur non trouvé dans Firestore');
    }

    const userData = userSnap.data() as any;

    if (userData.role === 'admin' && !userData.approved) {
      await signOut(this.auth);
      throw new Error("Votre compte admin doit d'abord être approuvé avant connexion.");
    }

    return userData;


  }


*/





async login(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(this.auth, email, password);

  // Récupération du rôle et approved depuis Firestore
  const userRef = doc(this.firestore, `users/${cred.user.uid}`);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    throw new Error('Utilisateur non trouvé dans Firestore');
  }

  const userData = userSnap.data() as any;

  if (userData.role === 'user') {
    // Vérification email uniquement pour les users
    if (!cred.user.emailVerified) {
      await signOut(this.auth);
      throw new Error('Email non vérifié. Vérifie ta boîte mail avant de te connecter.');
    }
  }

  // Vérification approved pour tous
  if (!userData.approved) {
    await signOut(this.auth);
    throw new Error('Votre compte doit être approuvé avant connexion.');
  }

  return userData;
}














  




  // Déconnexion
  async logout() {
    await signOut(this.auth);
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  // user actuel
  getCurrentUser() {
    localStorage.setItem('user', JSON.stringify(this.userSubject.value));
    return this.userSubject.value;
  }
}














