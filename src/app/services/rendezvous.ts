import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpHeaders
} from '@angular/common/http';
import { Observable } from 'rxjs';

const API = 'http://localhost:8081/api/rendezvous';


export interface PatientApi {
  id: number;
  nom: string;
  prenom: string;

  email?: string | null;
  telephone?: string | null;
}


export interface CreneauRendezVousApi {
  id: number;

  heureDebut: string;
  heureFin: string;

  disponible: boolean;

  typeSoin?: string | null;
}

export interface RendezVousApi {

  id: number;

  confirme: boolean;

  dateReservation: string;

  dateCreneau: string;

  heureCreneau: string;

  resumeChatbot?: string | null;

  patientId: number;

  patientNom: string;

  patientPrenom: string;

  patientTelephone?: string | null;

  creneauId: number;

  nomMedecin: string;

  prenomMedecin: string;
}


@Injectable({
  providedIn: 'root'
})
export class RendezVousService {

  private http = inject(HttpClient);


  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    if (!token) {
      return new HttpHeaders();
    }

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }


  /**
   * Récupère tous les rendez-vous.
   *
   * GET /api/rendez-vous
   */
  liste(): Observable<RendezVousApi[]> {
    return this.http.get<RendezVousApi[]>(
      API,
      {
        headers: this.getHeaders()
      }
    );
  }


  /**
   * Récupère un rendez-vous par son identifiant.
   *
   * GET /api/rendez-vous/{id}
   */
  getById(id: number): Observable<RendezVousApi> {
    return this.http.get<RendezVousApi>(
      `${API}/${id}`,
      {
        headers: this.getHeaders()
      }
    );
  }


  /**
   * Confirme un rendez-vous.
   *
   * PATCH /api/rendez-vous/{id}/confirmer
   */
  confirmer(id: number): Observable<string> {
    return this.http.patch(
      `http://localhost:8081/api/patient/${id}/confirmer`,
      {},
      {
        headers: this.getHeaders(),
        responseType: 'text'
      }
    );
  }


  /**
   * Annule ou refuse un rendez-vous.
   *
   * PATCH /api/rendez-vous/{id}/annuler
   */
  annuler(id: number): Observable<string> {
    return this.http.patch(
      `http://localhost:8081/api/patient/${id}/annuler`,
      {},
      {
        headers: this.getHeaders(),
        responseType: 'text'
      }
    );
  }
}