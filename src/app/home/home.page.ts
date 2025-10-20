import { Component } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/angular/standalone';

import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';






@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonicModule,
    CommonModule,RouterModule, 

 ],
})
export class HomePage {

  slideOpts = {
    initialSlide: 0,
    speed: 600,
    autoplay: true,
    loop: true
  };


  constructor(private router: Router) {}



  login() {
     this.router.navigateByUrl('/login');
    console.log('login clicked');
  }

  register() {
     this.router.navigateByUrl('/register');
    console.log('register clicked');
  }
}
