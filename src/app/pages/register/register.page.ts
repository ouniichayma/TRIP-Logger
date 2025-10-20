import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ToastController, LoadingController } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth';




@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class RegisterPage {
  email = '';
  password = '';
  role: 'user' | 'admin' = 'user';
  errorMessage = '';

  constructor(
    private auth: AuthService,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private router: Router
  ) {}

  async register() {
    if (!this.email || !this.password) {
      return this.showToast('Email et mot de passe obligatoires');
    }
    if (this.password.length < 6) {
      return this.showToast('Mot de passe minimum 6 caractères');
    }

    const loading = await this.loadingCtrl.create({ message: 'Création du compte...' });
    await loading.present();

    try {
      await this.auth.register(this.email, this.password, this.role);

      await loading.dismiss();
      const msg =
        this.role === 'admin'
          ? "Compte admin créé. En attente d'approbation."
          : 'Inscription réussie !';
      this.showToast(msg);

      this.router.navigateByUrl('/login', { replaceUrl: true });
    } catch (err: any) {
      await loading.dismiss();
      console.error('Erreur Firebase:', err);
      this.showToast(err.message || 'Erreur inconnue');
    }
  }

  async showToast(message: string) {
    const t = await this.toastCtrl.create({ message, duration: 3000 });
    await t.present();
  }
}
