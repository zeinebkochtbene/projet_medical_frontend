import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SpecialiteService } from '../specialite';

@Component({
  selector: 'app-specialite',
  imports: [FormsModule],
  templateUrl: './specialite.html',
  styleUrl: './specialite.css'
})
export class Specialite {

  x = 1;

  nom = '';
  description = '';
  id = 0;

  constructor(private ss: SpecialiteService) {}
ngOnInit(): void {
    this.afficherListe();
  }
  afficherListe() {
    this.x = 1;
    this.chargerSpecialites();
  }

  afficherAjout() {
    this.x = 2;
  }
  afficherModif() {
    this.x = 3;
  }

  chargerSpecialites() {
    this.ss.getAll().subscribe(data => {
      this.specialites = data;
    });
  }

  ajouterSpecialite() {

    const specialite = {
      nom: this.nom,
      description: this.description
    };

    this.ss.ajouter(specialite).subscribe({
    next: () => {

      alert('Spécialité ajoutée avec succès ✅');

      this.nom = '';
      this.description = '';

      this.x = 1; // retour à la liste

      this.afficherListe(); // recharge les données
    },

    error: (err) => {
      alert('Erreur lors de l\'ajout ❌');
      console.error(err);
    }
  });

  }

  specialites: any[] = [];
  modifier(s: any) {
    this.id = s.id;
  this.x = 3;
  this.nom = s.nom;
  this.description = s.description;

  }
  updateSpecialite(id:number) {

  const specialite = {
    id : id,
    nom: this.nom,
    description: this.description
  };

  this.ss.modifier(id, specialite).subscribe({
    next: () => {

      alert('Spécialité modifiée avec succès ✅');

      this.afficherListe();

    },
    error: err => {
      console.error(err);
      alert('Erreur lors de la modification ❌');
    }
  });

}

supprimer(id: number) {
  if(confirm('Supprimer cette spécialité ?')) {

    this.ss.delete(id).subscribe({
      next: () => {

        alert('Spécialité supprimée avec succès');

        this.afficherListe();

      },
      error: err => {
        console.error(err);
      }
    });

  }

}
}