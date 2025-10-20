import { CommonModule } from '@angular/common';
import { Component, AfterViewInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import * as maplibregl from 'maplibre-gl';

import { IonicModule, ToastController, LoadingController, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-map-modal',
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Choisir une position</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="close()">Fermer</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div id="map" style="height: 100%; width: 100%;"></div>
    </ion-content>
  `,


    imports: [CommonModule, FormsModule, IonicModule],
  standalone: true
})
export class MapModalComponent implements AfterViewInit {
  private map!: maplibregl.Map;
  private marker!: maplibregl.Marker;

  constructor(private modalCtrl: ModalController) {}







ngAfterViewInit() {
  this.map = new maplibregl.Map({
    container: 'map',
    style: 'https://tiles.stadiamaps.com/styles/alidade_smooth.json',
    center: [10.17, 36.8],
    zoom: 12
  });

  this.map.addControl(new maplibregl.NavigationControl());

  // Ajouter un marker au clic
  this.map.on('click', (e) => {
    const { lng, lat } = e.lngLat;
    if (this.marker) this.marker.remove();
    this.marker = new maplibregl.Marker({ color: '#007bff' })
      .setLngLat([lng, lat])
      .addTo(this.map);
  });

  /*// Exemple : ajouter POI depuis GeoJSON
  this.map.on('load', () => {
    this.map.addSource('poi', {
      type: 'geojson',
      data: 'assets/poi.geojson' // tes points d’intérêt
    });

    this.map.addLayer({
      id: 'poi-layer',
      type: 'symbol',
      source: 'poi',
      layout: {
        'icon-image': 'marker-15',
        'text-field': ['get', 'name'],
        'text-offset': [0, 1.2],
        'text-size': 12
      }
    });
  });





  */
}








  async close() {
    let data = null;
    if (this.marker) {
      const pos = this.marker.getLngLat();
      data = { lat: pos.lat, lng: pos.lng };
    }
    await this.modalCtrl.dismiss(data);
  }
}
