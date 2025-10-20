import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';


import { addIcons } from 'ionicons';
import { 
  warningOutline,
  calendar,
  add,
  checkmark,
  logOutOutline,
  camera,
  image,
  close,
  refresh
} from 'ionicons/icons';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor() {
// Ajouter toutes les icônes utilisées dans l'application
    addIcons({
      'warning-outline': warningOutline,
      'calendar': calendar,
      'add': add,
      'checkmark': checkmark,
      'log-out-outline': logOutOutline,
      'camera': camera,
      'image': image,
      'close': close,
      'refresh': refresh
    });

    
  }
}






