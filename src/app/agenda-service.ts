import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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

  liste(): Observable<PlageApiResponse[]> {
  return this.http.get<PlageApiResponse[]>(API);
}

  creer(body: PlageBody): Observable<PlageApi> {
    return this.http.post<PlageApi>(API, body);
  }

  modifier(id: number, body: PlageBody): Observable<PlageApi> {
    return this.http.put<PlageApi>(`${API}/${id}`, body);
  }

  supprimer(id: number): Observable<string> {
    return this.http.delete(`${API}/${id}`, {
      responseType: 'text'
    });
  }
  private readonly API_CRENEAUX = 'http://localhost:8081/api/creneaux';

listeCreneaux(): Observable<CreneauApi[]> {
  return this.http.get<CreneauApi[]>(this.API_CRENEAUX);
}
}