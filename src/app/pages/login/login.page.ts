// src/app/pages/login/login.page.ts
import { Component } from '@angular/core';
import { IonicModule, ToastController, LoadingController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth';









@Component({
  standalone: true,
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [IonicModule, CommonModule, FormsModule, RouterModule]
})
export class LoginPage {
  email = '';
  password = '';
  role = '';

  constructor(
    private auth: AuthService,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private router: Router
  ) {}










async login() {
  if (!this.email || !this.password) {
    return this.showToast('Email et mot de passe obligatoires');
  }

  const loading = await this.loadingCtrl.create({ message: 'Connexion...' });
  await loading.present();

  try {
    const userData = await this.auth.login(this.email, this.password);
    await loading.dismiss();

    // Redirection selon le rôle depuis Firestore
    if (userData.role === 'user') {
      this.showToast('Connexion réussie !');
      this.router.navigateByUrl('/dashboard', { replaceUrl: true });
    } else if (userData.role === 'admin') {
      this.showToast('Connexion admin réussie !');
      this.router.navigateByUrl('/admin', { replaceUrl: true });
    } else {
      this.showToast('Rôle inconnu');
    }

  } catch (err: any) {
    await loading.dismiss();
    this.showToast(err?.message || 'Erreur de connexion');
  }
}
















  private async showToast(message: string) {
    const toast = await this.toastCtrl.create({ 
      message, 
      duration: 3000,
      position: 'bottom'
    });
    await toast.present();
  }



ngOnInit() {
  console.log('LoginPage initialisée');
  console.log('AuthService:', !!this.auth);
  console.log('Router:', !!this.router);
}

// Méthode de test
testNavigation() {
  console.log('Test navigation vers /dashboard');
  this.router.navigateByUrl('/dashboard').then(success => {
    console.log('Navigation réussie:', success);
  }).catch(error => {
    console.error('Erreur navigation:', error);
  });
}





 

}
