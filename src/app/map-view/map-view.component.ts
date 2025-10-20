import { Component, Input, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core';
import * as maplibregl from 'maplibre-gl';

@Component({
  selector: 'app-map-view',
  template: `<div id="map" style="height: 300px; width: 100%; border-radius: 8px;"></div>`,
  standalone: true
})
export class MapViewComponent implements AfterViewInit, OnChanges {
  @Input() places: any[] = [];
  private map!: maplibregl.Map;
  private markers: maplibregl.Marker[] = [];

  ngAfterViewInit() {
    this.map = new maplibregl.Map({
      container: 'map',
      style: 'https://demotiles.maplibre.org/style.json',
      center: [10.17, 36.8],
      zoom: 11
    });

    // Optionnel : ajouter les contrôles de zoom
    this.map.addControl(new maplibregl.NavigationControl());

    this.map.on('load', () => {
      this.loadMarkers();
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['places'] && this.map && this.map.isStyleLoaded()) {
      this.loadMarkers();
    }
  }

  loadMarkers() {
    // Supprimer les anciens marqueurs
    this.markers.forEach(m => m.remove());
    this.markers = [];

    // Ajouter les nouveaux marqueurs
    this.places.forEach(p => {
      const popup = new maplibregl.Popup({ offset: 25 })
        .setHTML(`<b style="color:blue;">${p.name}</b><br><p style="color:blue;">${p.description}</p>`);

      const marker = new maplibregl.Marker({ color: '#e74c3c' })
        .setLngLat([p.lng, p.lat])
        .setPopup(popup)
        .addTo(this.map);

      this.markers.push(marker);
    });

    // Centrer la carte si au moins un lieu existe
    if (this.places.length > 0) {
      const bounds = new maplibregl.LngLatBounds();
      this.places.forEach(p => bounds.extend([p.lng, p.lat]));
      this.map.fitBounds(bounds, { padding: 40 });
    }
  }
}
