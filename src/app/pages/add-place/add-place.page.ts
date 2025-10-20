import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, LoadingController, AlertController } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth';
import { Firestore, collection, addDoc } from '@angular/fire/firestore';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

import { MapModalComponent } from 'src/app/map-modal/map-modal.component';


import { ModalController } from '@ionic/angular';


@Component({
  selector: 'app-add-place',
  templateUrl: './add-place.page.html',
  styleUrls: ['./add-place.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class AddPlacePage implements OnInit {
  name = '';
  description = '';
  image: string | null = null;
  lat: number | null = null;
  lng: number | null = null;

  user: any;

  private firestore = inject(Firestore);




    private modalCtrl = inject(ModalController);


  constructor(
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private auth: AuthService,
    private alertCtrl: AlertController,

  ) {}

  ngOnInit() {
    this.user = this.auth.getCurrentUser();
  }

  // ⚡ Afficher alert pour choisir caméra ou galerie
  async selectPhotoSource() {
    const alert = await this.alertCtrl.create({
      header: 'Ajouter une photo',
      message: 'Choisissez comment ajouter une photo',
      buttons: [
        {
          text: 'Galerie',
          handler: () => this.takePhoto(CameraSource.Photos)
        },
        {
          text: 'Caméra',
          handler: () => this.takePhoto(CameraSource.Camera)
        },
        {
          text: 'Annuler',
          role: 'cancel'
        }
      ]
    });
    await alert.present();
  }

  // 📸 Prendre ou choisir une photo
  async takePhoto(source: CameraSource) {
    try {
      const photo = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: source
      });
      this.image = photo.dataUrl || null;
    } catch (err) {
      console.error('Erreur photo:', err);
    }
  }

  // 📍 Obtenir la position
  async getLocation() {
    try {
      const coordinates = await Geolocation.getCurrentPosition();
      this.lat = coordinates.coords.latitude;
      this.lng = coordinates.coords.longitude;
    } catch (err) {
      console.error('Erreur géolocalisation:', err);
    }
  }

  // 💾 Enregistrer le lieu
  async submitPlace() {
    if (!this.name || !this.description || !this.image || !this.lat || !this.lng) {
      const t = await this.toastCtrl.create({ message: 'Remplis tous les champs !', duration: 2000 });
      t.present();
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Enregistrement...' });
    await loading.present();

    try {
      const user = this.auth.getCurrentUser();
      if (!user) throw new Error('Utilisateur non connecté');

      await addDoc(collection(this.firestore, 'places'), {
        name: this.name,
        description: this.description,
        imageUrl: this.image,
        lat: this.lat,
        lng: this.lng,
        createdBy: user.uid,
        createdAt: new Date(),
        ratings: [],
        comments: []
      });

      await loading.dismiss();
      Haptics.impact({ style: ImpactStyle.Medium });

      const t = await this.toastCtrl.create({ message: 'Lieu ajouté ! ✅', duration: 2000 });
      t.present();

      // Reset form
      this.name = '';
      this.description = '';
      this.image = null;
      this.lat = null;
      this.lng = null;
    } catch (err: any) {
      await loading.dismiss();
      const t = await this.toastCtrl.create({ message: err.message || 'Erreur inconnue', duration: 3000 });
      t.present();
    }
  }









































// ⚡ Choisir comment ajouter la position
async selectPosition() {
  const alert = await this.alertCtrl.create({
    header: 'Ajouter une position',
    message: 'Choisissez comment définir la position',
    buttons: [
      {
        text: 'Ma position actuelle',
        handler: () => this.getLocation()
      },
      {
        text: 'Choisir sur la carte',
        handler: () => this.openMapModal()
      },
      {
        text: 'Annuler',
        role: 'cancel'
      }
    ]
  });
  await alert.present();
}






async openMapModal() {
  const modal = await this.modalCtrl.create({
    component: MapModalComponent
  });

  await modal.present();

  const { data } = await modal.onDidDismiss();
  if (data) {
    this.lat = data.lat;
    this.lng = data.lng;
  }
}










}
