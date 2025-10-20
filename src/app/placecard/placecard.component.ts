import { Component, Input, OnInit } from '@angular/core';


import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-placecard',
 template: `
  <ion-card>
    <img [src]="place.imageUrl" alt="photo du lieu">
    <ion-card-header >
      <ion-card-title>{{ place.name }}</ion-card-title>
    </ion-card-header>
    <ion-card-content>
      <p>{{ place.description }}</p>
      <div class="stars">
        <ion-icon *ngFor="let s of [1,2,3,4,5]"
                  [name]="s <= avgRating ? 'star' : 'star-outline'">
        </ion-icon>
      </div>
    </ion-card-content>



     <ng-content></ng-content>
  </ion-card>
  `,
  standalone: true,
  imports: [CommonModule, IonicModule],
  styles: [`
    ion-card img {width: 100%; height: 180px; object-fit: cover; }
    .stars { color: #d7ba15ff; }
  `]
})
export class PlacecardComponent {
  @Input() place: any;

  get avgRating() {
    const r = this.place?.ratings || [];
    return r.length ? r.reduce((a: number, b: number) => a + b, 0) / r.length : 0;
  }
}
