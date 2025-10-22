import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { provideRouter } from '@angular/router';
import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideStorage, getStorage } from '@angular/fire/storage';
import { firebaseConfig } from './environments/firebase';

import { defineCustomElements } from '@ionic/pwa-elements/loader';



import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';





import {  initializeFirestore, persistentLocalCache, memoryLocalCache } from '@angular/fire/firestore';
import { provideHttpClient } from '@angular/common/http';

defineCustomElements(window);






bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
      provideHttpClient(),
    provideIonicAngular(),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },

    // 🔹 Initialisation Firebase
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideAuth(() => getAuth()),

    // ❌ Désactiver la persistance IndexedDB (pas de cache offline)
    provideFirestore(() => {
      const firestore = initializeFirestore(initializeApp(firebaseConfig), {
        localCache: memoryLocalCache()
      });
      return firestore;
    }),

    provideStorage(() => getStorage())
  ]
}).catch(err => console.error('Erreur de démarrage Firebase:', err));
