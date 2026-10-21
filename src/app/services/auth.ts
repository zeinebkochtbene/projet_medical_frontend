import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class Auth {
  private baseUrl = 'http://localhost:8080'; 

  constructor(private http: HttpClient) {}

  login(credentials: { email: string, motDePasse: string }): Observable<any> {
    // On ajoute { responseType: 'text' } car le backend renvoie une chaîne de caractères
    return this.http.post(`${this.baseUrl}/auth/login`, credentials);
  }

  // Dans ton fichier auth.ts, ajoute ceci si ce n'est pas déjà fait :
signup(userData: any): Observable<any> {
  return this.http.post(`${this.baseUrl}/auth/signup`, userData);
}
// --- AJOUTE CETTE MÉTHODE POUR LE MÉDECIN ---
  signupMedecin(doctorData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/signup/medecin`, doctorData);
  }
  
}
