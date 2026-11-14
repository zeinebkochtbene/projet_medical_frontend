
import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { finalize, Observable } from 'rxjs';
import { Router } from '@angular/router';

export interface LoginResponse {
  id:Number;
  nom: string;
  prenom: string;
  email: string;
  image: string | null;
  role: string;
  token: string;
}


@Injectable({
  providedIn: 'root',
})
export class Auth {
 
  private baseUrl = 'http://localhost:8081';
  private router = inject(Router);
  private http = inject(HttpClient);

    private token: string | null = localStorage.getItem('token');

  readonly user = signal<Omit<LoginResponse, 'token'> | null>(null);

  login(credentials: { email: string; motDePasse: string }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/auth/login`, credentials);
  }

  signup(userData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/signup`, userData);
  }

  signupMedecin(doctorData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/signup/medecin`, doctorData);
  }

  saveSession(response: LoginResponse): void {
  const { token, ...user } = response;

  this.token = token;
  this.user.set(user);

  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

  getToken(): string | null {
    return this.token;
  }

  getUser(): Omit<LoginResponse, 'token'> | null {
    return this.user();
  }

  isLoggedIn(): boolean {
    return this.token !== null;
  }
logout(): Observable<string> {
    const token = localStorage.getItem('token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.post(
      `${this.baseUrl}/logout`,
      {},
      {
        headers,
        responseType: 'text'
      }
    ).pipe(
      finalize(() => {
        this.nettoyerSession();
      })
    );
  }

  private nettoyerSession(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    sessionStorage.clear();

    this.router.navigate(['/login']);
  }
}

