import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { from, Observable } from 'rxjs';
import { Specialite, SpecialiteService } from './specialite';
export interface MedecinResponse {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  approved: boolean;
  numeroOrdre: string | null;
    specialite: Specialite | null;

}

export interface MedecinRequest {
  nom: string;
  prenom: string;
  email: string;
  specialite: Specialite |null;
  numeroOrdre: string;
  approved: boolean;
}

@Injectable({ providedIn: 'root' })
export class MedecinService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8081/api/medecins';

  getAll(): Observable<MedecinResponse[]> {
    return this.http.get<MedecinResponse[]>(this.apiUrl);
  }

  getNotApproved(): Observable<MedecinResponse[]> {
    return this.http.get<MedecinResponse[]>(
      `${this.apiUrl}/not-approved`
    );
  }

  getById(id: number): Observable<MedecinResponse> {
    return this.http.get<MedecinResponse>(`${this.apiUrl}/${id}`);
  }

  create(request: MedecinRequest): Observable<MedecinResponse> {
    return this.http.post<MedecinResponse>(this.apiUrl, request);
  }

  update(
    id: number,
    request: MedecinRequest
  ): Observable<MedecinResponse> {
    return this.http.put<MedecinResponse>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  approve(id: number): Observable<MedecinResponse> {
    return this.http.put<MedecinResponse>(
      `http://localhost:8081/admin/${id}/approve`,
      {}
    );
  }
}