import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';

import {
  CreneauApi,
  PlageApi,
  PlageBody,
  PlageService,
  RendezVousApi
} from '../agenda-service';
import { Auth } from '../services/auth';
import { FormsModule } from '@angular/forms';
import { RendezVousService } from '../services/rendezvous';
export interface CreneauPlanning extends CreneauApi {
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
interface JourPlanning {
  date: string;
  nom: string;
  numero: string;
  mois: string;
}


@Component({
  selector: 'app-plage-horaire',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './plage-horaire.html',
  styleUrl: './plage-horaire.css'
})
export class PlageHoraire implements OnInit {
  rendezVous: RendezVousApi[] = [];
  userStocke = localStorage.getItem('user');
  u = JSON.parse(this.userStocke!);

  private service = inject(PlageService);
private rendezVousService = inject(RendezVousService);
private authService = inject(Auth);

  x = 1;

  idEdition: number | null = null;
creneaux: CreneauApi[] = [];
  plages: PlageApi[] = [];
  jours: JourPlanning[] = [];
  creneauxPlanning: CreneauPlanning[] = [];

  erreur = '';
  chargement = false;
  deconnexionEnCours = false;

  dateReference = new Date();

  // Valeurs du formulaire
  date = '';
  heureDebut = '';
  heureFin = '';
  duree = 30;
  medecinId: number | null = null;

  // Plage visible du planning
  heureMin = 7;
  heureMax = 20;
  hauteurHeure = 100;

 ngOnInit(): void {
  this.chargerMedecinConnecte();
  this.genererSemaine(this.dateReference);
  this.charger();
 
}
creneauConfirme(creneau: CreneauPlanning): boolean {
  return creneau.confirme === true;
}
refuserDemande(id: number): void {
  this.erreur = '';

  this.rendezVousService
    .annuler(id)
    .subscribe({
      next: () => {
        this.charger();
      },

      error: erreur => {
        console.error(
          'Annulation impossible :',
          erreur
        );

        this.erreur = this.message(
          erreur,
          'Annulation impossible.'
        );
      }
    });
}
accepterDemande(id: number): void {
  this.erreur = '';

  this.rendezVousService
    .confirmer(id)
    .subscribe({
      next: () => {
        /*
         * Le rendez-vous devient confirmé.
         * Après rechargement, le patient apparaît
         * dans le créneau correspondant.
         */
        this.charger();
      },

      error: erreur => {
        console.error(
          'Confirmation impossible :',
          erreur
        );

        this.erreur = this.message(
          erreur,
          'Confirmation impossible.'
        );
      }
    });
}
creneauLibre(creneau: CreneauPlanning): boolean {
  return !this.creneauConfirme(creneau);
}
private chargerMedecinConnecte(): void {

  if (!this.userStocke) {
    this.medecinId = null;
    this.erreur = 'Utilisateur connecté introuvable.';
    return;
  }

  try {
    const user = JSON.parse(this.userStocke);

    const id = Number(
      user.id ??
      user.medecinId ??
      user.utilisateur?.id
    );

    if (Number.isInteger(id) && id > 0) {
      this.medecinId = id;
      console.log('Médecin ID :', this.medecinId);
    } else {
      this.medecinId = null;
      this.erreur = "L'identifiant du médecin est invalide.";
    }
  } catch (erreur) {
    console.error('Utilisateur localStorage invalide :', erreur);

    this.medecinId = null;
    this.erreur = 'Les données de connexion sont invalides.';
  }
}

  afficherFormulaire(): void {
  this.x = 2;
  this.idEdition = null;
  this.erreur = '';

  this.date = '';
  this.heureDebut = '';
  this.heureFin = '';
  this.duree = 30;

  if (this.medecinId === null) {
    this.chargerMedecinConnecte();
  }
}

  afficherListe(): void {
    this.x = 1;
    this.idEdition = null;
    this.erreur = '';

    this.charger();
  }

 logout(){
    this.authService.logout()
    
   }


  charger(): void {
  this.chargement = true;
  this.erreur = '';

  this.service.liste().subscribe({
    next: (data: PlageApi[]) => {
      this.plages = data;

      this.service.listeCreneaux().subscribe({
        next: (creneaux: CreneauApi[]) => {
          this.creneaux = creneaux;
          this.genererCreneauxPlanning();
          this.chargement = false;
        },
        error: erreur => {
          console.error('Erreur chargement créneaux:', erreur);
          this.erreur = 'Impossible de charger les créneaux.';
          this.chargement = false;
        }
      });
    },
    error: erreur => {
      console.error('Erreur chargement plages:', erreur);
      this.erreur = 'Chargement impossible.';
      this.chargement = false;
    }
  });
}
private genererCreneauxPlanning(): void {
  const debutPlanning = this.heureMin * 60;

  this.creneauxPlanning = this.plages.flatMap(
    (plage: PlageApi): CreneauPlanning[] =>
      (plage.creneaux ?? []).map(
        (creneau: CreneauApi): CreneauPlanning => {

          const debut =
            this.heureEnMinutes(creneau.heureDebut);

          const fin =
            this.heureEnMinutes(creneau.heureFin);

          const rendezVousConfirme = this.rendezVous.find(
            (rendezVous: RendezVousApi) =>
              rendezVous.confirme === true &&
              rendezVous.creneauId === creneau.id
          );

         const patientNom = rendezVousConfirme?.patientNom;
const patientPrenom = rendezVousConfirme?.patientPrenom;
const patientTelephone = rendezVousConfirme?.patientTelephone;
const patientId = rendezVousConfirme?.patientId;

const resume =
  rendezVousConfirme?.resumeChatbot?.trim() || undefined;

return {
  ...creneau,

  plageId: plage.id,
  date: plage.date,

  medecinId: plage.medecin.id,

  medecinNom:
    `${plage.medecin.prenom} ${plage.medecin.nom}`.trim(),

  confirme:
    rendezVousConfirme !== undefined,

  rendezVousId:
    rendezVousConfirme?.id,

  patientId: patientId,

patientNom: patientNom,

patientPrenom: patientPrenom,

patientTelephone: patientTelephone ?? undefined,

  typeSoin:
    creneau.typeSoin ?? undefined,

  resume,

  resumeDisponible:
    Boolean(resume),

  top:
    ((debut - debutPlanning) / 60) *
    this.hauteurHeure,

  hauteur:
    ((fin - debut) / 60) *
    this.hauteurHeure
};
        }
      )
  );
}

private heureEnMinutes(heure: string): number {
  const [heures, minutes] = heure
    .split(':')
    .map(Number);

  return (heures ?? 0) * 60 + (minutes ?? 0);
}

creneauxDuJour(date: string): CreneauPlanning[] {
  return this.creneauxPlanning
    .filter(
      (creneau: CreneauPlanning) =>
        creneau.date === date
    )
    .sort(
      (a: CreneauPlanning, b: CreneauPlanning) =>
        a.heureDebut.localeCompare(b.heureDebut)
    );
}





  get heures(): number[] {
    return Array.from(
      {
        length: this.heureMax - this.heureMin + 1
      },
      (_, index) => this.heureMin + index
    );
  }

  get hauteurPlanning(): number {
    return (
      (this.heureMax - this.heureMin) *
      this.hauteurHeure
    );
  }
  dureeCreneau(creneau: CreneauApi): number {
    return (
      this.heureEnMinutes(creneau.heureFin) -
      this.heureEnMinutes(creneau.heureDebut)
    );
  }

  semainePrecedente(): void {
    const date = new Date(this.dateReference);
    date.setDate(date.getDate() - 7);

    this.dateReference = date;
    this.genererSemaine(date);
  }

  semaineSuivante(): void {
    const date = new Date(this.dateReference);
    date.setDate(date.getDate() + 7);

    this.dateReference = date;
    this.genererSemaine(date);
  }

  aujourdHui(): void {
    this.dateReference = new Date();
    this.genererSemaine(this.dateReference);
  }

  private genererSemaine(reference: Date): void {
    const debut = new Date(reference);

    const jour = debut.getDay();
    const differenceLundi = jour === 0 ? -6 : 1 - jour;

    debut.setDate(debut.getDate() + differenceLundi);
    debut.setHours(12, 0, 0, 0);

    this.jours = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(debut);
      date.setDate(debut.getDate() + index);

      return {
        date: this.formatDateLocale(date),

        nom: new Intl.DateTimeFormat('fr-FR', {
          weekday: 'short'
        }).format(date),

        numero: new Intl.DateTimeFormat('fr-FR', {
          day: '2-digit'
        }).format(date),

        mois: new Intl.DateTimeFormat('fr-FR', {
          month: 'short'
        }).format(date)
      };
    });
  }

  private formatDateLocale(date: Date): string {
    const annee = date.getFullYear();
    const mois = String(date.getMonth() + 1).padStart(2, '0');
    const jour = String(date.getDate()).padStart(2, '0');

    return `${annee}-${mois}-${jour}`;
  }

  estAujourdhui(date: string): boolean {
    return date === this.formatDateLocale(new Date());
  }

  selectionnerCreneau(creneau: CreneauPlanning): void {
    console.log('Créneau sélectionné :', creneau);
    console.log('Plage ID :', creneau.plageId);
    console.log('Médecin ID :', creneau.medecinId);
  }

  private message(
    erreur: any,
    messageParDefaut: string
  ): string {
    if (typeof erreur?.error === 'string') {
      return erreur.error;
    }

    return erreur?.error?.message ?? messageParDefaut;
  }
  private normaliserHeure(heure: string): string {
  return heure.length === 5
    ? `${heure}:00`
    : heure;
}

  private reinitialiserFormulaire(): void {
  this.date = '';
  this.heureDebut = '';
  this.heureFin = '';
  this.duree = 30;
}
  enregistrer(): void {
  this.erreur = '';

  // Validation des champs
  if (
    !this.date ||
    !this.heureDebut ||
    !this.heureFin
  ) {
    this.erreur =
      'La date, l’heure de début et l’heure de fin sont obligatoires.';
    return;
  }

  if (this.duree <= 0) {
    this.erreur =
      'La durée du créneau doit être supérieure à zéro.';
    return;
  }

  const debut = this.heureEnMinutes(this.heureDebut);
  const fin = this.heureEnMinutes(this.heureFin);

  if (fin <= debut) {
    this.erreur =
      "L'heure de fin doit être après l'heure de début.";
    return;
  }

  const dureePlage = fin - debut;

  if (this.duree > dureePlage) {
    this.erreur =
      'La durée du créneau ne peut pas dépasser celle de la plage horaire.';
    return;
  }

  if (this.medecinId == null) {
    this.erreur =
      "L'identifiant du médecin est obligatoire.";
    return;
  }

  const body: PlageBody = {
    date: this.date,
    heureDebut: this.normaliserHeure(this.heureDebut),
    heureFin: this.normaliserHeure(this.heureFin),
    dureeCreneau: this.duree,
    medecinId: this.medecinId
  };

  this.chargement = true;

  const requete = this.idEdition === null
    ? this.service.creer(body)
    : this.service.modifier(this.idEdition, body);

  requete.subscribe({
    next: () => {
      this.chargement = false;
      this.erreur = '';

      // Retour au planning
      this.x = 1;
      this.idEdition = null;

      this.reinitialiserFormulaire();
      this.charger();
    },

    error: erreur => {
      this.chargement = false;

      console.error(
        'Erreur pendant l’enregistrement :',
        erreur
      );

      if (erreur.status === 409) {
        this.erreur =
          'Cette plage horaire chevauche une plage existante.';
        return;
      }

      if (erreur.status === 400) {
        this.erreur =
          erreur.error?.message ??
          erreur.error ??
          'Les informations saisies sont invalides.';
        return;
      }

      if (erreur.status === 401) {
        this.erreur =
          'Votre session a expiré. Veuillez vous reconnecter.';
        return;
      }

      this.erreur = this.message(
        erreur,
        'Enregistrement impossible.'
      );
    }
  });
}
get nbCreneaux(): number {
  if (
    !this.heureDebut ||
    !this.heureFin ||
    this.duree <= 0
  ) {
    return 0;
  }

  const debut = this.heureEnMinutes(this.heureDebut);
  const fin = this.heureEnMinutes(this.heureFin);

  if (fin <= debut) {
    return 0;
  }

  return Math.floor((fin - debut) / this.duree);
}
get totalLibres(): number {
  return this.plages.reduce(
    (total: number, plage: PlageApi) =>
      total +
      (plage.creneaux ?? []).filter(
        (creneau: CreneauApi) =>
          creneau.disponible
      ).length,
    0
  );
}

get totalReserves(): number {
  return this.plages.reduce(
    (total: number, plage: PlageApi) =>
      total +
      (plage.creneaux ?? []).filter(
        (creneau: CreneauApi) =>
          !creneau.disponible
      ).length,
    0
  );
}
}