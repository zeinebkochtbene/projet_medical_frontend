import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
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
  typeSoin?: string | null;
}
interface CreneauPlanning extends CreneauApi {
  plageId: number;
  date: string;
  medecinId: number;
  medecinNom: string;

  rendezVousId?: number;
  confirme: boolean;

  patientId?: number;
  patientNom?: string;
  patientPrenom?: string;
  patientTelephone?: string;

  resume?: string;
  resumeDisponible: boolean;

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

export interface PlageBody {
  date: string;
  heureDebut: string;
  heureFin: string;
  dureeCreneau: number;
  medecinId: number;
}
export interface CreneauRendezVousApi {
  id: number;
  heureDebut: string;
  heureFin: string;
  disponible: boolean;
  typeSoin?: string | null;
}
export interface PatientApi {
  id: number;
  nom: string;
  prenom: string;
  email?: string | null;
  telephone?: string | null;
  dateNaissance?: string;
}

export interface RendezVousApi {

  id: number;

  confirme: boolean;

  refuse: boolean;
  dateCreneau?: string;

  patientId: number;

  patientNom: string;

  patientPrenom: string;

  patientTelephone?: string;

  creneauId: number;

  dateReservation: string;

  heureCreneau: string;

  resumeChatbot?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class PlageService {
supprimerCreneau(id: number) {
  const token = localStorage.getItem('token');

  return this.http.delete(
    `http://localhost:8081/api/creneaux/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      },
      responseType: 'text'
    }
  );
}
  private http = inject(HttpClient);

  private getUserId(): number | null {
    const valeur = localStorage.getItem('user');

    if (!valeur) {
      return null;
    }

    try {
      const user = JSON.parse(valeur);

      const id = Number(
        user.id ??
        user.medecinId ??
        user.medecin?.id ??
        user.utilisateur?.id
      );

      return Number.isInteger(id) && id > 0
        ? id
        : null;

    } catch {
      return null;
    }
  }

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
   * Plages du médecin connecté.
   *
   * Endpoint attendu :
   * GET /api/plages-horaires/{medecinId}
   */
  liste(): Observable<PlageApi[]> {
    const medecinId = this.getUserId();

    if (medecinId === null) {
      throw new Error(
        "L'identifiant du médecin connecté est introuvable."
      );
    }

    return this.http.get<PlageApi[]>(
      `${API}/${medecinId}`,
      {
        headers: this.getHeaders()
      }
    );
  }

  /**
   * Toutes les plages, si le backend expose cet endpoint.
   */
  listeToutes(): Observable<PlageApi[]> {
    return this.http.get<PlageApi[]>(
      API,
      {
        headers: this.getHeaders()
      }
    );
  }

  creer(body: PlageBody): Observable<PlageApi> {
    return this.http.post<PlageApi>(
      API,
      body,
      {
        headers: this.getHeaders()
      }
    );
  }

  modifier(
    id: number,
    body: PlageBody
  ): Observable<PlageApi> {
    return this.http.put<PlageApi>(
      `${API}/${id}`,
      body,
      {
        headers: this.getHeaders()
      }
    );
  }

  supprimer(id: number): Observable<string> {
    return this.http.delete(
      `${API}/${id}`,
      {
        headers: this.getHeaders(),
        responseType: 'text'
      }
    );
  }

  listeCreneaux(): Observable<CreneauApi[]> {
    return this.http.get<CreneauApi[]>(
      'http://localhost:8081/api/creneaux',
      {
        headers: this.getHeaders()
      }
    );
  }
  getPatientById(id:number):Observable<PatientApi>{
    return this.http.get<PatientApi>(
      `http://localhost:8081/api/patient/${id}`,
      {
        headers: this.getHeaders()
      }
    );
  }
  }

