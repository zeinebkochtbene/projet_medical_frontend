import { Component } from '@angular/core';
import {  RouterLink, RouterOutlet } from '@angular/router';

import { Auth } from '../../services/auth';


@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet,RouterLink],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
})
export class AdminLayout {

   constructor(private authService: Auth) {}
  logout() {
    localStorage.removeItem('token');
localStorage.removeItem('user');
    this.authService.logout();
  }

}
