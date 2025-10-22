import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

import { Adminservice } from 'src/app/services/adminservice';

import { firstValueFrom, Subscription } from 'rxjs';
import { AuthService } from 'src/app/services/auth';

import { IonicModule, AlertController, ToastController, IonRouterOutlet } from '@ionic/angular';


// Capacitor imports
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { Firestore, getDocs, collection, doc, updateDoc, deleteDoc } from '@angular/fire/firestore';



import { ChartData, ChartType } from 'chart.js';


import { Chart, registerables } from 'chart.js';
import { TimeAgoPipe } from 'src/app/pipes/time-ago-pipe';
Chart.register(...registerables);






@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  standalone: true,
  imports: [  CommonModule, FormsModule,IonicModule, TimeAgoPipe]
})
export class AdminPage implements OnInit {
  users: any[] = [];
  places: any[] = [];
  recentPlaces: any[] = [];

  totalUsers = 0;
  totalAdmins = 0;
  pendingAdmins = 0;

  searchTerm = '';
  notifTitle = '';
  notifMessage = '';



  usersChart: any;
placesChart: any;

private timeAgoPipe = new TimeAgoPipe();

  private subs: Subscription[] = [];
  private lastPendingCount = 0;

  constructor(
    private adminService: Adminservice,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
    private firestore: Firestore,
    
  ) {}

  async ngOnInit() {
    // charger listes et stats
    this.subs.push(this.adminService.getAllUsers().subscribe(list => {
      this.users = list || [];
      this.calculateStats();
    }));

    this.subs.push(this.adminService.getAllPlaces().subscribe(list => {
      this.places = (list || []).sort((a,b) => {
        const da = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
        const db = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
        return db - da;
      });
    }));

    // recent places (this week)
    this.subs.push(this.adminService.getRecentPlacesThisWeek().subscribe(list => {
      this.recentPlaces = list || [];
       this.createBarChart();
    }));

    // subscription sur pending admins => trigger local notif si nouveau
    this.subs.push(this.adminService.getPendingAdminsQuery().subscribe(async pending => {
      this.pendingAdmins = (pending || []).length;
      // notifier seulement si on détecte une augmentation (nouveau admin en attente)
      if (this.pendingAdmins > this.lastPendingCount) {
        await this.triggerLocalNotification('Admin en attente', `Il y a ${this.pendingAdmins} admin(s) en attente d'approbation`);
      }
      this.lastPendingCount = this.pendingAdmins;
    }));

    // register local notifications permission (Capacitor)
    try {
      const perm = await LocalNotifications.requestPermissions();
      // perm.granted / perm.display? dépend plateforme
    } catch (e) {
      console.warn('LocalNotifications permission failed', e);
    }




this.subs.push(this.adminService.getAllUsers().subscribe(list => {
  this.users = list || [];
  this.calculateStats(); // calcule stats à partir de this.users
}));

this.subs.push(this.adminService.getAllPlaces().subscribe(list => {
  this.places = list || [];
  this.updateBarChart();
}));




  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }














ngAfterViewInit() {
  this.createPieChart();
  this.createBarChart();
}







activeSegment: string = 'users'; // valeur par défaut

segmentChanged(event: any) {
  this.activeSegment = event.detail.value;
}








pieChartLabels: string[] = ['Utilisateurs', 'Admins'];
pieChartData: ChartData<'pie', number[], string | string[]> = {
  labels: this.pieChartLabels,
  datasets: [
    { data: [this.totalUsers, this.totalAdmins,this.pendingAdmins] }
  ]
};






calculateStats() {
  this.totalUsers = this.users.filter(u => u.role === 'user').length;
  this.totalAdmins = this.users.filter(u => u.role === 'admin').length;
  this.pendingAdmins = this.users.filter(u => u.role === 'admin' && !u.approved).length;

  // update chart
  this.pieChartData.datasets[0].data = [this.totalUsers, this.totalAdmins, this.pendingAdmins];
  this.updatePieChart(); // OK
}






  filteredUsers() {
    if (!this.searchTerm.trim()) return this.users;
    return this.users.filter(user =>
      (user.displayName || '').toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      (user.email || '').toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  // approve admin via service
  async approveUser(user: any) {
    const alert = await this.alertCtrl.create({
      header: 'Approuver admin',
      message: `Approuver ${user.email} ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Approuver',
          handler: async () => {
            await this.adminService.approveUser(user.uid || user.id || user.uid, true);
            this.showToast('Admin approuvé');
            // créer une notification interne (document) pour informer l'utilisateur
            await this.adminService.createNotification({ title: 'Compte approuvé', body: `Votre compte admin ${user.email} a été approuvé.` , data: { uid: user.uid || user.id }});
          }
        }
      ]
    });
    await alert.present();
  }

  // delete user doc
  async deleteUser(user: any) {
    const alert = await this.alertCtrl.create({
      header: 'Supprimer utilisateur',
      message: `Supprimer ${user.email} ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          handler: async () => {
            await this.adminService.deleteUserDoc(user.uid || user.id);
            this.showToast('Utilisateur supprimé');
          }
        }
      ]
    });
    await alert.present();
  }

 
  async deletePlace(place: any) {
    const ok = confirm(`Supprimer le lieu "${place.name}" ?`);
    if (!ok) return;
    await this.adminService.deletePlace(place.id);
    this.showToast('Lieu supprimé');
  }

  // COMMENTS management
  /*async removeComment(place: any, comment: any) {
    const ok = confirm('Supprimer ce commentaire ?');
    if (!ok) return;
    await this.adminService.removeComment(place.id, comment);
    this.showToast('Commentaire supprimé');
  }

  
*/






async removeComment(place: any, comment: any) {
  const ok = confirm('Supprimer ce commentaire ?');
  if (!ok) return;

  await this.adminService.removeComment(place.id, comment.id);
  this.showToast('Commentaire supprimé');
}



  

  // GENERATE REPORT (txt) : stats + users list + recent places
  async generateReport() {
    try {
      // counts
      const counts = await this.adminService.getCounts();

      // get all users (snapshot)
      const usersSnap = await getDocs(collection(this.firestore, 'users'));
      const usersList = usersSnap.docs.map(d => d.data());

      // recent places (dernière semaine) via service (observable -> first)
      const recentObs = this.adminService.getRecentPlacesThisWeek();
      const recent = await firstValueFrom(recentObs);

      const report = {
        generatedAt: new Date().toISOString(),
        counts,
        usersCount: usersList.length,
        users: usersList.map(u => ({ email: (u as any).email, role: (u as any).role, approved: (u as any).approved })),
        recentPlaces: recent.map((p: any) => ({ id: p.id, name: p.name, createdAt: p.createdAt }))
      };

      const content = JSON.stringify(report, null, 2);
      const fname = `report-${Date.now()}.txt`;

      await Filesystem.writeFile({
        path: fname,
        data: content,
        directory: Directory.Documents,
        encoding: Encoding.UTF8
      });

      // optional: share
      await Share.share({ title: 'Rapport admin', text: 'Rapport généré', dialogTitle: 'Partager rapport admin' });

      // notify local admin that file created
      await this.triggerLocalNotification('Rapport généré', `Rapport créé: ${fname}`);

      this.showToast('Rapport généré ✅');
    } catch (err) {
      console.error(err);
      this.showToast('Erreur génération rapport');
    }
  }





  
  // trigger a local notification (Capacitor)
  private async triggerLocalNotification(title: string, body: string) {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Date.now() % 100000,
            title,
            body,
            schedule: { at: new Date(Date.now() + 100) },
           sound: undefined,

            smallIcon: 'ic_launcher'
          }
        ]
      });
    } catch (e) {
      console.warn('LocalNotifications schedule failed', e);
    }
  }

  // helper toast
  private async showToast(msg: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 2000 });
    await t.present();
  }










async loadUsers() {
  this.subs.push(this.adminService.getAllUsers().subscribe(list => {
    this.users = list || [];
    this.calculateStats();
  }));
  this.showToast('Liste des utilisateurs rechargée ✅');
}












createPieChart() {
  const ctx = document.getElementById('usersChart') as HTMLCanvasElement;
  this.usersChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Utilisateurs', 'Admins','Admins en attente'],
      datasets: [{
        data: [this.totalUsers, this.totalAdmins],
        backgroundColor: ['#2ecc71', '#3498db','#f1c40f']
      }]
    },
    options: {
      plugins: {
        legend: { position: 'bottom' },
        title: { display: true, text: 'Répartition des comptes' }
      }
    }
  });
}

updatePieChart() {
  if (!this.usersChart) {
    this.createPieChart();
  } else {
    this.usersChart.data.datasets[0].data = [this.totalUsers, this.totalAdmins, this.pendingAdmins];
    this.usersChart.update();
  }
}



/*
createBarChart() {
console.log('recentPlaces:', this.recentPlaces);



  const ctx = document.getElementById('placesChart') as HTMLCanvasElement;
  const weekDays = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
  const counts: any = { 'Dimanche':0, 'Lundi':0, 'Mardi':0, 'Mercredi':0, 'Jeudi':0, 'Vendredi':0, 'Samedi':0 };

  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());

  this.recentPlaces.forEach(p => {

console.log('Valeur de createdAt:', p.createdAt);
console.log('Type de createdAt:', typeof p.createdAt);


    const date = p.createdAt.toDate();
console.log('Date convertie :', date);


    if (!isNaN(date.getTime()) && date >= startOfWeek) {
      const dayName = weekDays[date.getDay()];
      counts[dayName]++;
    }
  });

  this.placesChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: weekDays,
      datasets: [{
        label: 'Lieux ajoutés cette semaine',
        data: weekDays.map(d => counts[d]),
        backgroundColor: '#3498db'
      }]
    },
    options: {
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1 }
        }
      }
    }
  });
}
*/






createBarChart() {
  const ctx = document.getElementById('placesChart') as HTMLCanvasElement;
  const weekDays = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
  const counts: Record<string, number> = {
    'Dimanche':0, 'Lundi':0, 'Mardi':0, 'Mercredi':0, 
    'Jeudi':0, 'Vendredi':0, 'Samedi':0
  };

  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());
  startOfWeek.setHours(0,0,0,0);

  this.recentPlaces.forEach(p => {
    if (!p.createdAt) return;
    const date = p.createdAt.toDate ? p.createdAt.toDate() : new Date(p.createdAt);
    if (!date || isNaN(date.getTime())) return;
    if (date >= startOfWeek) {
      const dayName = weekDays[date.getDay()];
      counts[dayName]++;
    }
  });

  if (this.placesChart) this.placesChart.destroy();

  this.placesChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: weekDays,
      datasets: [{
        label: 'Lieux ajoutés cette semaine',
        data: weekDays.map(d => counts[d]),
        backgroundColor: '#7434dbff'
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 } }
      },
      plugins: { legend: { position: 'top' } }
    }
  });
}












updateBarChart() {
  if (!this.placesChart) {
    this.createBarChart();
  } else {
    this.placesChart.data.labels = this.recentPlaces.map(p => new Date(p.createdAt).toLocaleDateString());
    this.placesChart.data.datasets[0].data = this.recentPlaces.map(() => 1);
    this.placesChart.update();
  }
}




generateAvatar(email: string): string {
  const initials = email.split('@')[0].slice(0,2).toUpperCase();
  return `https://ui-avatars.com/api/?name=${initials}&background=3498db&color=fff&rounded=true`;
}




}