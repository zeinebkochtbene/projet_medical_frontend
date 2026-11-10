import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Specialite {
  id: number;
  nom: string;
  description : string
}

@Injectable({
  providedIn: 'root'
})
export class SpecialiteService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8081/api/specialites';

  getAll(): Observable<Specialite[]> {
    return this.http.get<Specialite[]>(this.apiUrl);
  }
   ajouter(specialite: any) {
    return this.http.post(
      this.apiUrl,
      specialite
    );
  }
  delete(id:Number){
    return this.http.delete(
      `${this.apiUrl}/${id}`
    );
  }
  modifier(id:Number,specialite:any){
    return this.http.put(
      `${this.apiUrl}/${id}`,specialite
    )
  }
}