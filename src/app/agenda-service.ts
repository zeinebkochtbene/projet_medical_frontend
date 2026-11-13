import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Auth, LoginResponse } from './services/auth';

const API = 'http://localhost:8081/api/plages-horaires';



export interface MedecinApi {
  id: number;
  nom: string;
  prenom: string;
}

export interface CreneauApi {
  id: number;
  heureDebut: string;
  heureFin: string;
  disponible: boolean;
  motif?: string | null;
  patientNom?: string | null;
  patientPrenom?: string | null;
  patientTelephone?: string | null;
  typeSoin?: string | null;
}

interface CreneauPlanning extends CreneauApi {
  plageId: number;
  date: string;
  medecinId: number;
  medecinNom: string;
  
  top: number;
  hauteur: number;
}

export interface PlageApi {
  id: number;
  date: string;
  heureDebut: string;
  heureFin: string;
  medecin: MedecinApi;
  creneaux?: CreneauApi[];
}

export interface PlageApiResponse {
  id: number;
  date: string;
  heureDebut: string;
  heureFin: string;
  medecin: MedecinApi;
  creneaux?: CreneauApi[];
}



export interface PlageBody {
  date: string;
  heureDebut: string;
  heureFin: string;
  dureeCreneau: number;
  medecinId: number;
}
@Injectable({ providedIn: 'root' })
export class PlageService {
  private http = inject(HttpClient);
private authService = inject(Auth);
   user = JSON.parse(localStorage.getItem('user') || '{}');

  private getHeaders() {
    const token = localStorage.getItem('token');


    return {
      Authorization: `Bearer ${token}`
    };
  }

  liste(): Observable<PlageApiResponse[]> {
    return this.http.get<PlageApiResponse[]>(`${API}/${this.user.id}`, {
      headers: this.getHeaders()
    });
  }

  creer(body: PlageBody): Observable<PlageApi> {
    return this.http.post<PlageApi>(API, body, {
      headers: this.getHeaders()
    });
  }

  modifier(id: number, body: PlageBody): Observable<PlageApi> {
    return this.http.put<PlageApi>(`${API}/${id}`, body, {
      headers: this.getHeaders()
    });
  }

  supprimer(id: number): Observable<string> {
    return this.http.delete(`${API}/${id}`, {
      headers: this.getHeaders(),
      responseType: 'text'
    });
  }

  listeCreneaux(): Observable<CreneauApi[]> {
    return this.http.get<CreneauApi[]>(
      'http://localhost:8081/api/creneaux',
      { headers: this.getHeaders() }
    );
  }
}