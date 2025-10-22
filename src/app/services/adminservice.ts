import { Injectable } from '@angular/core';
import { Firestore, collection, collectionData, doc, updateDoc, deleteDoc, addDoc, getDocs,getDoc, query, where,orderBy, } from '@angular/fire/firestore';
import { Observable } from 'rxjs';



import { arrayRemove } from 'firebase/firestore';

@Injectable({
  providedIn: 'root'
})
export class Adminservice {
  constructor(private firestore: Firestore) {}
getAllUsers(): Observable<any[]> {
const col = collection(this.firestore, 'users');
return collectionData(col, { idField: 'uid' }) as Observable<any[]>;
}


approveUser(uid: string, approved: boolean) {
const ref = doc(this.firestore, `users/${uid}`);
return updateDoc(ref, { approved });
}


setUserRole(uid: string, role: 'user' | 'admin') {
const ref = doc(this.firestore, `users/${uid}`);
return updateDoc(ref, { role });
}


deleteUserDoc(uid: string) {
const ref = doc(this.firestore, `users/${uid}`);
return deleteDoc(ref);
}


// PLACES / POSTS
getAllPlaces() {
const col = collection(this.firestore, 'places');
return collectionData(col, { idField: 'id' }) as Observable<any[]>;
}


approvePlace(placeId: string, approved: boolean) {
const ref = doc(this.firestore, `places/${placeId}`);
return updateDoc(ref, { approved });
}


deletePlace(placeId: string) {
return deleteDoc(doc(this.firestore, `places/${placeId}`));
}










// Requête personnalisée : utilisateurs en attente d'approbation




















  // renvoie les lieux récents (dernière semaine)
  getRecentPlacesThisWeek(): Observable<any[]> {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const q = query(collection(this.firestore, 'places'), where('createdAt', '>=', oneWeekAgo));
    // cast as any for AngularFire compatibility
    return collectionData(q as any, { idField: 'id' }) as Observable<any[]>;
  }










async removeComment(placeId: string, commentId: string) {
  const placeRef = doc(this.firestore, `places/${placeId}`);

  // récupérer le document
  const placeSnap = await getDoc(placeRef);
  if (!placeSnap.exists()) return;

  const data = placeSnap.data();
  const comments: any[] = data ? data['comments'] || [] : [];

console.log('Commentaires avant suppression:', comments);
const newComments = comments.filter(c => c.id !== commentId);


console.log('Commentaires après suppression:', newComments);


  // mettre à jour le document
  await updateDoc(placeRef, { comments: newComments });
}











  // 
  async createNotification(payload: { title: string; body: string; data?: any }) {
    const colRef = collection(this.firestore, 'notifications');
    return addDoc(colRef, {
      title: payload.title,
      body: payload.body,
      data: payload.data || {},
      createdAt: new Date(),
      fromAdmin: true
    });
  }

  // STATS: counts
  async getCounts() {
    const usersQ = query(collection(this.firestore, 'users'));
    const placesQ = query(collection(this.firestore, 'places'));

    const usersSnap = await getDocs(usersQ as any);
    const placesSnap = await getDocs(placesQ as any);

    return {
      users: usersSnap.size,
      places: placesSnap.size
    };
  }

  // Pending admins observable
  getPendingAdminsQuery(): Observable<any[]> {
    const q = query(
      collection(this.firestore, 'users'),
      where('role', '==', 'admin'),
      where('approved', '==', false),
      orderBy('createdAt', 'desc')
    );
    return collectionData(q as any, { idField: 'uid' }) as Observable<any[]>;
  }




}