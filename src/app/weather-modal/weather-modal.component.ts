import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';


import { IonicModule, ModalController } from '@ionic/angular';

@Component({
  selector: 'app-weather-modal',
 template: `
    <ion-header class="weather-header">
      <ion-toolbar color="success">
        <ion-title>{{ place?.name }}</ion-title>
        <ion-buttons slot="end">
          <ion-button fill="clear" color="light" (click)="close()">
            ✖
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding weather-content">
      <div class="weather-container">
        <!-- Image principale -->
        <div class="image-wrapper">
          <img [src]="place?.imageUrl" alt="place image" class="place-image" />
          <div class="overlay"></div>
          <h2 class="place-name">{{ place?.name }}</h2>
        </div>

        <!-- Météo -->
        <div class="weather-info">
          <img [src]="weather?.icon" alt="weather icon" class="weather-icon" />
          <h2 class="weather-desc">{{ weather?.description | titlecase }}</h2>

          <ion-card class="weather-card">
            <ion-card-content>
              <div class="weather-stat">
                🌡 <span>Température :</span> <b>{{ weather?.temp }} °C</b>
              </div>
              <div class="weather-stat">
                💧 <span>Humidité :</span> <b>{{ weather?.humidity }} %</b>
              </div>
              <div class="weather-stat">
                🌬 <span>Vent :</span> <b>{{ weather?.wind }} m/s</b>
              </div>
            </ion-card-content>
          </ion-card>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    /* ----- STRUCTURE ----- */
    .weather-content {
      --background: linear-gradient(135deg, #a7ffeb, #81d4fa);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding-bottom: 2rem;
    }

    .weather-container {
      width: 100%;
      max-width: 600px;
      background: rgba(255, 255, 255, 0.9);
      border-radius: 20px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      overflow: hidden;
      animation: fadeIn 0.5s ease;
    }

    /* ----- IMAGE ----- */
    .image-wrapper {
      position: relative;
      width: 100%;
      height: 220px;
      overflow: hidden;
    }

    .place-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      filter: brightness(0.8);
      transition: transform 0.6s ease;
    }

    .image-wrapper:hover .place-image {
      transform: scale(1.05);
    }

    .overlay {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(to bottom, transparent 50%, rgba(0, 0, 0, 0.5));
    }

    .place-name {
      position: absolute;
      bottom: 10px;
      left: 20px;
      font-size: 1.5rem;
      color: white;
      font-weight: bold;
      text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.8);
    }

    /* ----- WEATHER INFO ----- */
    .weather-info {
      text-align: center;
      padding: 1.5rem;
    }

    .weather-icon {
      width: 80px;
      height: 80px;
      margin-bottom: 10px;
    }

    .weather-desc {
      font-size: 1.3rem;
      font-weight: 600;
      color: #00796b;
      margin-bottom: 1rem;
    }

    .weather-card {
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.95);
      box-shadow: 0 2px 10px rgba(0, 150, 136, 0.2);
    }

    .weather-stat {
      font-size: 1rem;
      color: #004d40;
      margin: 0.4rem 0;
    }

    .weather-stat span {
      color: #00796b;
      font-weight: 500;
    }

    /* ----- HEADER ----- */
    .weather-header {
      --background: linear-gradient(90deg, #00796b, #0288d1);
      color: white;
      text-align: center;
    }

    /* ----- ANIMATIONS ----- */
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `],
  imports: [IonicModule, CommonModule],
})
export class WeatherModalComponent 
{
  @Input() place: any;
  @Input() weather: any;

  constructor(private modalCtrl: ModalController) {}

  close() {
    this.modalCtrl.dismiss();
  }
}