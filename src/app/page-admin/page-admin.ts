import { Component } from '@angular/core';
import { RedirectCommand, Router, RouterLink, RouterOutlet } from '@angular/router';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-page-admin',
  imports: [RouterOutlet,RouterLink],
  templateUrl: './page-admin.html',
  styleUrl: './page-admin.css',
})
export class PageAdmin {
  nom:any;
   n = 0;
   user = JSON.parse(localStorage.getItem('user') || '{}');
activeMenu = 'specialite';
  deconnexionEnCours: any;
ngOnInit(){
  if(this.user==null || this.user.role!="ADMIN"){
    this.router.navigateByUrl('/login');
  }

}

setActive(menu: string) {
  this.activeMenu = menu;
}
   constructor(private authService: Auth,public router: Router) {
    this.nom = this.user.prenom+" "+this.user.nom;
    if(this.user.image){this.n=1;}
   }
   logout(): void {
    if (this.deconnexionEnCours) {
      return;
    }

    this.deconnexionEnCours = true;

    this.authService.logout().subscribe({
      next: () => {
        this.deconnexionEnCours = false;

        localStorage.removeItem('user');
        localStorage.removeItem('token');

        this.router.navigateByUrl('/login');
      },

      error: erreur => {
        console.error(
          'Erreur de déconnexion :',
          erreur
        );

        this.deconnexionEnCours = false;

        localStorage.removeItem('user');
        localStorage.removeItem('token');

        this.router.navigateByUrl('/login');
      }
    });
  }

}
