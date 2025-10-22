import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth';
import { Firestore, collection, collectionData, doc, updateDoc, arrayUnion } from '@angular/fire/firestore';
import { BehaviorSubject, combineLatest, Observable, Subscription } from 'rxjs';
import { MapViewComponent } from 'src/app/map-view/map-view.component';
import { FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';
import { TimeAgoPipe } from 'src/app/pipes/time-ago-pipe';
import { TruncatePipe } from 'src/app/pipes/truncate-pipe';



import { ModalController } from '@ionic/angular';
import { WeatherModalComponent } from 'src/app/weather-modal/weather-modal.component';
import { WeatherService } from 'src/app/services/weather-service';
import { HttpClientModule } from '@angular/common/http';



interface Comment {
  id: string;
  user: string;
  text: string;
  createdAt: any;
}

interface Rating {
  user: string;
  value: number;
}

interface Place {
  id: string;
  name: string;
  description: string;
  lat: number;
  lng: number;
  ratings?: Rating[];
  comments?: Comment[];
  newRating?: number; // Changé pour être optionnel
  imageUrl?: string;
  createdBy?: string;
  createdAt?: any;
  tags?: string[];
  category?: string;
}

interface Weather {
  temp: number;
  icon: string;
  description: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [
    IonicModule, 
    CommonModule, 
    MapViewComponent, 
    FormsModule,
    TruncatePipe,
    TimeAgoPipe,
     HttpClientModule 
  ]
})
export class DashboardPage implements OnInit, OnDestroy {
  user: any;
  places$!: Observable<Place[]>;
  filteredPlaces: Place[] = [];
  
  // États UI
  isGridView = true;
  showMap = true;
  isLoading = false;
  activeFilter = 'all';
  searchTerm = '';
  
  // Observables pour la recherche/filtrage
  private searchSubject = new BehaviorSubject<string>('');
  private filterSubject = new BehaviorSubject<string>('all');
  private filterSubscription!: Subscription;

  // Stats
  totalPlaces = 0;
  totalComments = 0;
  totalRatings = 0;
  averageRating = 0;
  ratedPlaces = 0;
  commentedPlaces = 0;






 
  userRatings: { [placeId: string]: number } = {};

  filters = [
    { key: 'all', label: 'Tous', icon: 'apps-outline', color: 'primary' },
    { key: 'rated', label: 'Notés', icon: 'star-outline', color: 'warning' },
    { key: 'commented', label: 'Commentés', icon: 'chatbubbles-outline', color: 'success' },
    { key: 'recent', label: 'Récents', icon: 'time-outline', color: 'tertiary' }
  ];
  
  weather: Weather = {
    temp: 22,
    icon: 'sunny',
    description: 'Ensoleillé'
  };

  private firestore = inject(Firestore);
  private toastCtrl = inject(ToastController);

  constructor(private router: Router, public auth: AuthService,  private weatherService: WeatherService,
  private modalCtrl: ModalController) {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(searchTerm => {
      this.searchTerm = searchTerm;
      this.applyFilters();
    });
  }






  ngAfterViewInit() {
   
    if (this.showMap) {
      setTimeout(() => {
        this.initializeMapOnLoad();
      }, 200);
    }
  }

  private initializeMapOnLoad() {
    // Attendre que le DOM soit complètement rendu
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
      
      // Forcer le composant carte à se réinitialiser
      const mapContainer = document.querySelector('.map-container');
      if (mapContainer) {
        mapContainer.classList.remove('map-container');
        setTimeout(() => {
          mapContainer.classList.add('map-container');
        }, 10);
      }
    }, 100);
  }







  ngOnInit() {
   // this.user =localStorage.getItem('user');

    this.user = this.auth.getCurrentUser();
    this.loadPlaces();


     localStorage.setItem('user', JSON.stringify(this.user.value));



    
  }

  ngOnDestroy() {
    this.searchSubject.complete();
    this.filterSubject.complete();
    if (this.filterSubscription) {
      this.filterSubscription.unsubscribe();
    }
  }

  private loadPlaces() {
    this.isLoading = true;
    const placesRef = collection(this.firestore, 'places');

    this.places$ = collectionData(placesRef, { idField: 'id' }).pipe(
      map((places: any[]) =>
        places.map(p => ({
          ...p,
          id: String(p.id),
         // CORRECTION : Utilisez l'objet userRatings
          newRating: this.userRatings[p.id] || 0,
          comments: p.comments ?? [],
          ratings: p.ratings ?? [],
          createdAt: p.createdAt?.toDate ? p.createdAt.toDate() : p.createdAt,
          tags: p.tags ?? [],
          category: p.category ?? 'general'
        }))
      )
    );

    this.filterSubscription = this.places$.subscribe(places => {
      this.filteredPlaces = places;
      this.calculateStats(places);
      this.applyFilters();
      this.isLoading = false;
    });
  }




  
  getAverageRating(ratings?: Rating[]): number {
    if (!ratings || ratings.length === 0) return 0;
    const sum = ratings.reduce((acc: number, rating: Rating) => acc + rating.value, 0);
    return Math.round((sum / ratings.length) * 10) / 10;
  }






    // CORRECTION : Méthode pour définir une note temporaire
  setUserRating(placeId: string, rating: number) {
    this.userRatings[placeId] = rating;
    
    // Met à jour localement l'affichage
    const place = this.filteredPlaces.find(p => p.id === placeId);
    if (place) {
      place.newRating = rating;
    }
  }





  
 

  getRatingColor(rating: number): string {
    if (rating >= 4) return 'success';
    if (rating >= 3) return 'warning';
    return 'danger';
  }


 async addRating(placeId: string, rating: number) {
    if (rating < 1 || rating > 5) {
      this.presentToast('La note doit être entre 1 et 5', 'warning');
      return;
    }

    try {
      const placeRef = doc(this.firestore, `places/${placeId}`);
      await updateDoc(placeRef, {
        ratings: arrayUnion({ 
          user: this.user?.displayName || this.user?.email || 'Utilisateur', 
          value: rating 
        })
      });
      
      // Réinitialise la note temporaire après enregistrement
      this.userRatings[placeId] = 0;
      
      this.presentToast(`Note de ${rating} ⭐ ajoutée !`, 'success');
      
      // Recharge les données pour mettre à jour la moyenne
      this.loadPlaces();
    } catch (error) {
      console.error('Erreur ajout note:', error);
      this.presentToast('Erreur lors de l\'ajout de la note', 'error');
    }
  }

  // Le reste de votre code reste inchangé...
  private calculateStats(places: Place[]) {
    this.totalPlaces = places.length;
    this.totalComments = places.reduce((sum: number, place: Place) => sum + (place.comments?.length || 0), 0);
    this.totalRatings = places.reduce((sum: number, place: Place) => sum + (place.ratings?.length || 0), 0);
    
    const allRatings: Rating[] = [];
    places.forEach(place => {
      if (place.ratings) {
        allRatings.push(...place.ratings);
      }
    });
    
    this.averageRating = allRatings.length > 0 
      ? allRatings.reduce((sum: number, rating: Rating) => sum + rating.value, 0) / allRatings.length
      : 0;

    this.ratedPlaces = places.filter(place => (place.ratings?.length || 0) > 0).length;
    this.commentedPlaces = places.filter(place => (place.comments?.length || 0) > 0).length;
  }

  toggleViewMode() {
    this.isGridView = !this.isGridView;
  }

  toggleMap() {
    this.showMap = !this.showMap;
  }

  setFilter(filter: string) {
    this.activeFilter = filter;
    this.applyFilters();
  }

  onSearch(event: any) {
    this.searchSubject.next(event.detail.value || '');
  }

  private applyFilters() {
    if (!this.places$) return;

    this.places$.subscribe(places => {
      let filtered = [...places];

      if (this.searchTerm) {
        const term = this.searchTerm.toLowerCase();
        filtered = filtered.filter(place =>
          place.name.toLowerCase().includes(term) ||
          place.description.toLowerCase().includes(term)
        );
      }

      switch (this.activeFilter) {
        case 'rated':
          filtered = filtered.filter(place => (place.ratings?.length || 0) > 0);
          break;
        case 'commented':
          filtered = filtered.filter(place => (place.comments?.length || 0) > 0);
          break;
        case 'recent':
          filtered = filtered.sort((a, b) => {
            const dateA = a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt);
            const dateB = b.createdAt instanceof Date ? b.createdAt : new Date(b.createdAt);
            return dateB.getTime() - dateA.getTime();
          }).slice(0, 10);
          break;
      }

      this.filteredPlaces = filtered;
    });
  }

  async addPlace() {
    this.router.navigateByUrl('/add-place');
  }

  async logout() {
    await this.auth.logout();
  }

  async refreshData() {
    this.isLoading = true;
    setTimeout(() => {
      this.loadPlaces();
      this.presentToast('Données actualisées', 'success');
    }, 1000);
  }

  trackByPlaceId(index: number, place: Place): string {
    return place.id;
  }



  openProfile() {
    this.router.navigateByUrl('/profile');
  }

  openFilters() {
    this.presentToast('Filtres avancés - À implémenter');
  }

  async addComment(placeId: string, comment: string) {
    const trimmedComment = comment.trim();
    
    if (!trimmedComment) {
      this.presentToast('Veuillez écrire un commentaire', 'warning');
      return;
    }

    try {
      const placeRef = doc(this.firestore, `places/${placeId}`);
      await updateDoc(placeRef, {
        comments: arrayUnion({ 
  
          id: `${placeId}_${new Date().getTime()}`,
          
          user: this.user?.displayName || this.user?.email || 'Utilisateur', 
          text: trimmedComment, 
          createdAt: new Date() 
        })
      });
      
      this.presentToast('Commentaire ajouté ✅', 'success');
      // reinitialiser le champs de commentaire
      this.loadPlaces();
    } catch (error) {
      this.presentToast('Erreur lors de l\'ajout du commentaire', 'error');
    }
  }

  private async presentToast(message: string, color: 'success' | 'warning' | 'error' = 'success') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      color,
      position: 'top'
    });
    await toast.present();
  }
















/*



async openPlaceDetails(place: Place) {
  try {
    const weather = await this.weatherService.getWeather(place.lat, place.lng).toPromise();

    const modal = await this.modalCtrl.create({
      component: WeatherModalComponent,
      componentProps: { place, weather },
      breakpoints: [0, 0.5, 0.8],
      initialBreakpoint: 0.7,
      cssClass: 'weather-modal'
    });

    await modal.present();
  } catch (error) {
    console.error('Erreur lors du chargement météo:', error);
    this.presentToast('Impossible de récupérer la météo pour ce lieu', 'warning');
  }
}




*/





async openPlaceDetails(place: Place) {
  try {
    console.log('Récupération météo pour :', place);
    const weather = await this.weatherService.getWeather(place.lat, place.lng).toPromise();
    console.log('Données météo reçues :', weather);

    const modal = await this.modalCtrl.create({
      component: WeatherModalComponent,
      componentProps: { place, weather },
      cssClass: 'weather-modal'
    });

    await modal.present();
  } catch (error) {
    console.error('Erreur détaillée météo:', error);
    this.presentToast('Impossible de récupérer la météo pour ce lieu', 'warning');
  }
}








}