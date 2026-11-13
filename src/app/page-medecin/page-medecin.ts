import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-page-medecin',
  imports: [RouterOutlet,RouterLink],
  templateUrl: './page-medecin.html',
  styleUrl: './page-medecin.css',
})
export class PageMedecin {
  constructor(private authservice:Auth,public router:Router){}
  nom:any;
   n = 0;
   user = JSON.parse(localStorage.getItem('user') || '{}');
activeMenu = 'specialite';
ngOnInit(){
  if(this.user==null || this.user.role!="ADMIN"){
    this.router.navigateByUrl('/login');
  }

}
logout(){
    this.authservice.logout()
   }
}
