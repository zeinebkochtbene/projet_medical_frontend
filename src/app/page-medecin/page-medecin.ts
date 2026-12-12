import {
  Component,
  inject,
  OnInit
} from '@angular/core';

import {
  Router,
  RouterLink,
  RouterOutlet
} from '@angular/router';

import {
  FormsModule
} from '@angular/forms';

import {
  CommonModule
} from '@angular/common';

import {
  Auth
} from '../services/auth';

import {
  PlageService,
  PlageApi,
  PlageBody,
  CreneauApi,
  RendezVousApi,
  CreneauRendezVousApi
} from '../agenda-service';
import { RendezVousService } from '../services/rendezvous';
import { CreneauPlanning } from '../plage-horaire/plage-horaire';
interface JourPlanning {
  date: string;
  nom: string;
  numero: string;
  mois: string;
}
interface DemandePlanning {
  id: number;

  patientId?: number;
  patientNom: string;
  patientPrenom?: string;

  date: string;
  heure: string;

  typeConsultation: string;

  resume?: string;
  resumeDisponible?: boolean;

  creneau?: CreneauRendezVousApi;
}


interface RendezVousPatient {
  id: number;
  date: string;
  heure: string;
  confirme?: boolean;
  resume?: string;
  typeConsultation?: string;
}
export interface RendezVous {
  id: number;
  dateReservation: string;
  confirme: boolean;
  patientId: number;
  patientNom?: string;
  patientPrenom?: string;
  patientTelephone?: string;
  creneauId: number;
  resumeChatbot?: string;
  dateCreneau: string;
  heureCreneau: string; 
  nomMedecin: string;
  prenomMedecin: string;
  specialite: string;
  cabinet: string;
}

interface PatientPlanning {
  id?: number;
  nomComplet: string;
  telephone?: string;
  age?: number;
  poids?: number;
  email?: string;
  dateCreation?: string;
  derniereModification?: string;
  dateResume?: string;
  resumeSymptomes?: string;
  dureeSymptomes?: string;
  orientation?: string;
  rendezVous?: RendezVousPatient[];
}


@Component({
  selector: 'app-page-medecin',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule
  ],

  templateUrl: './page-medecin.html',
  styleUrl: './page-medecin.css'
})
export class PageMedecin implements OnInit {
  private rendezVousService = inject(RendezVousService);
  private  agendaService = inject(PlageService)
  disponible = false
confirme = true;
  minDate: string = ''
 
rendezVous: RendezVousApi[] = [];

  /*
   * 1 = planning
   * 2 = formulaire de plage
   * 3 = fiche patient
   */
  x = 1;

  n = 0;
  nom = '';

  activeMenu = 'planning';

  user: any = null;

  medecinId: number | null = null;
  nomMedecin = '';

  plages: PlageApi[] = [];
  creneauxPlanning: CreneauPlanning[] = [];
  jours: JourPlanning[] = [];

  demandesEnAttente: DemandePlanning[] = [];

  patientSelectionne: PatientPlanning | null = null;
  recherchePatient = '';

  erreur = '';
  chargement = false;
  deconnexionEnCours = false;

  voirSemaine = false;

  dateReference = new Date();

  dateSelectionnee =
    this.formatDateLocale(new Date());

  heureMin = 7;
  heureMax = 20;
  hauteurHeure = 60;

  /*
   * Formulaire de plage horaire
   */
  idEdition: number | null = null;

  date = '';
  heureDebut = '';
  heureFin = '';
  duree = 30;


  constructor(
    private authservice: Auth,
    private plageService: PlageService,
    public router: Router
  ) {}
  creneauEnAttente(creneau: CreneauPlanning): boolean {
  return (
    !creneau.disponible &&
    !creneau.confirme
  );
}
confirmerDemande(id: number): void {
  this.rendezVousService.confirmer(id)
    .subscribe(() => this.charger());
}

annulerDemande(id: number): void {
  this.rendezVousService.annuler(id)
    .subscribe(() => this.charger());
}


  ngOnInit(): void {
    this.recupererUtilisateurConnecte();
     const today = new Date();
    const offset = today.getTimezoneOffset();
    const localDate = new Date(today.getTime() - (offset * 60 * 1000));
    
    this.minDate = localDate.toISOString().split('T')[0];

    if (
      !this.user ||
      this.user.role !== 'MEDECIN'
    ) {
      this.router.navigateByUrl('/login');
      return;
    }

    this.genererSemaine(this.dateReference);
    this.charger();
  }
  // Appelez cette méthode dans charger() juste après this.rendezVous = rendezVous ?? [];
private genererDemandesEnAttente(): void {

  this.demandesEnAttente = this.rendezVous

    .filter(
      rdv =>
        !rdv.confirme &&
        !rdv.refuse
    )

    .map(rdv => ({
      id: rdv.id,
      patientId: rdv.patientId,
      patientNom:
        `${rdv.patientPrenom} ${rdv.patientNom}`,
      date: rdv.dateReservation,
      heure: rdv.heureCreneau,
      typeConsultation: 'Consultation'
    }));
}

// Accepter une demande -> passe confirme à true -> bascule le créneau en "réservé"
accepterDemande(rdvId: number): void {
  // Remplacez .confirmer(rdvId) par le nom de votre méthode dans RendezVousService
  (this.rendezVousService as any).confirmer(rdvId).subscribe({
    next: () => {
      // 1. Mettre à jour localement le statut du rendez-vous
      const rdv = this.rendezVous.find(r => r.id === rdvId);
      if (rdv) {
        rdv.confirme = true;
      }

      // 2. Retirer la mini-carte de la liste "Demandes à valider"
      this.genererDemandesEnAttente();

      // 3. Mettre à jour le planning pour afficher le créneau comme réservé/confirmé
      this.genererCreneauxPlanning();
    },
    error: (err: any) => {
      console.error('Erreur lors de la confirmation :', err);
      this.erreur = this.messageErreur(err, 'Impossible de confirmer ce rendez-vous.');
    }
  });
}

// Refuser une demande -> supprime la réservation -> libère le créneau
refuserDemande(rdvId: number): void {
  this.rendezVousService.annuler(rdvId).subscribe({
    next: () => {
      this.charger();
    },
    error: (err: any) => {
      console.error('Erreur lors du refus :', err);
      this.erreur = this.messageErreur(err, 'Impossible de refuser ce rendez-vous.');
    }
  });
}


// Ouvrir la fiche patient depuis la mini-carte ou le planning
ouvrirResume(demande: any): void {
  const rdv = this.rendezVous.find(r => r.id === (demande.rendezVousId ?? demande.id));
  this.ouvrirFichePatient(rdv ? { ...rdv, ...demande } : demande);
}



  private recupererUtilisateurConnecte(): void {
    const valeur = localStorage.getItem('user');

    if (!valeur) {
      this.user = null;
      this.medecinId = null;
      return;
    }

    try {
      this.user = JSON.parse(valeur);

      const id = Number(
        this.user.id ??
        this.user.medecinId ??
        this.user.medecin?.id ??
        this.user.utilisateur?.id
      );

      this.medecinId =
        Number.isInteger(id) && id > 0
          ? id
          : null;

      this.nomMedecin = [
        this.user.prenom,
        this.user.nom
      ]
        .filter(Boolean)
        .join(' ');

      this.nom = this.nomMedecin;

    } catch (erreur) {
      console.error(
        'Utilisateur localStorage invalide :',
        erreur
      );

      this.user = null;
      this.medecinId = null;
    }
  }


  /*
   * CHARGEMENT
   */

  charger(): void {
    this.chargement = true;
    this.erreur = '';

    this.plageService.liste().subscribe({
      next: (data: PlageApi[]) => {
        /*
         * Le médecin ne doit voir que ses propres plages.
         */
        this.plages = data
          .filter(
            (plage: PlageApi) =>
              this.medecinId === null ||
              plage.medecin?.id === this.medecinId
          )
          .sort(
            (a: PlageApi, b: PlageApi) =>
              `${a.date}${a.heureDebut}`.localeCompare(
                `${b.date}${b.heureDebut}`
              )
          );

        this.genererCreneauxPlanning();

        this.chargement = false;
      },

      error: erreur => {
        
        console.error(
          'Erreur de chargement :',
          erreur
        );

        this.chargement = false;

        this.erreur = this.messageErreur(
          erreur,
          'Chargement du planning impossible.'
        );
        this.router.navigateByUrl('/login');
      }
    });
    this.rendezVousService.liste().subscribe({
  next: (rendezVous) => {
    console.log(rendezVous)

    this.rendezVous = rendezVous ?? [];

    this.genererDemandesEnAttente();

    this.genererCreneauxPlanning();
  }
});
  }


  private genererCreneauxPlanning(): void {
  const debutPlanning = this.heureMin * 60;

  this.creneauxPlanning = this.plages.flatMap(
    (plage: PlageApi): CreneauPlanning[] =>
      (plage.creneaux ?? []).map(
        (creneau: CreneauApi): CreneauPlanning => {
          const debut = this.heureEnMinutes(
            creneau.heureDebut
          );

          const fin = this.heureEnMinutes(
            creneau.heureFin
          );

          const rendezVousConfirme = this.rendezVous.find(
            (rdv: RendezVousApi) =>
              rdv.confirme === true &&
              rdv.creneauId === creneau.id
          );
          
          const patientNom = rendezVousConfirme?.patientNom ?? undefined;
          const patientPrenom = rendezVousConfirme?.patientPrenom ?? undefined;
          const patientTelephone = rendezVousConfirme?.patientTelephone ?? undefined;
          const patientId = rendezVousConfirme?.patientId ?? undefined;
          

          const resume =
            rendezVousConfirme
              ?.resumeChatbot
              ?.trim() || undefined;

          return {
            ...creneau,

            plageId: plage.id,
            date: plage.date,

            medecinId:
              plage.medecin?.id ??
              this.medecinId ??
              0,

            medecinNom: plage.medecin
              ? `${plage.medecin.prenom ?? ''} ${plage.medecin.nom ?? ''}`.trim()
              : this.nomMedecin,

            confirme:
              rendezVousConfirme !== undefined,

            rendezVousId:
              rendezVousConfirme?.id,

           patientId: patientId,

patientNom: patientNom,

patientPrenom: patientPrenom,

patientTelephone: patientTelephone,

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


  /*
   * PLANNING DU JOUR
   */
  rendezVousConfirme(
  creneau: CreneauPlanning
): boolean {
  return creneau.confirme === true;
}

creneauLibre(
  creneau: CreneauPlanning
): boolean {
  return !this.rendezVousConfirme(creneau);
}

  get consultationsDuJour(): CreneauPlanning[] {
    return this.creneauxPlanning
      .filter(
        (creneau: CreneauPlanning) =>
          creneau.date ===
          this.dateSelectionnee
      )
      .sort(
        (
          a: CreneauPlanning,
          b: CreneauPlanning
        ) =>
          a.heureDebut.localeCompare(
            b.heureDebut
          )
      );
  }


  get creneauxMatin(): CreneauPlanning[] {
    return this.consultationsDuJour.filter(
      (creneau: CreneauPlanning) =>
        this.heureEnMinutes(
          creneau.heureDebut
        ) < 12 * 60
    );
  }


  get creneauxApresMidi(): CreneauPlanning[] {
    return this.consultationsDuJour.filter(
      (creneau: CreneauPlanning) =>
        this.heureEnMinutes(
          creneau.heureDebut
        ) >= 14 * 60
    );
  }


  get totalLibresDuJour(): number {
    return this.consultationsDuJour.filter(
      (creneau: CreneauPlanning) =>
        creneau.disponible
    ).length;
  }


  get prochainCreneau(): CreneauPlanning | null {
    return (
      this.consultationsDuJour.find(
        (creneau: CreneauPlanning) =>
          !creneau.disponible &&
          (
            this.statutCreneau(creneau) ===
              'EN_COURS' ||
            this.statutCreneau(creneau) ===
              'A_VENIR'
          )
      ) ?? null
    );
  }


  statutCreneau(
    creneau: CreneauPlanning
  ): 'TERMINE' | 'EN_COURS' | 'A_VENIR' | 'LIBRE' {

    if (creneau.disponible) {
      return 'LIBRE';
    }

    const maintenant = new Date();

    const debut = new Date(
      `${creneau.date}T${creneau.heureDebut}`
    );

    const fin = new Date(
      `${creneau.date}T${creneau.heureFin}`
    );

    if (maintenant >= fin) {
      return 'TERMINE';
    }

    if (
      maintenant >= debut &&
      maintenant < fin
    ) {
      return 'EN_COURS';
    }

    return 'A_VENIR';
  }


  libelleStatut(
    creneau: CreneauPlanning
  ): string {
    switch (this.statutCreneau(creneau)) {
      case 'TERMINE':
        return 'Terminé';

      case 'EN_COURS':
        return 'En cours';

      case 'LIBRE':
        return 'Libre';

      default:
        return 'À venir';
    }
  }


  get totalTermines(): number {
    return this.consultationsDuJour.filter(
      (creneau: CreneauPlanning) =>
        this.statutCreneau(creneau) ===
        'TERMINE'
    ).length;
  }


  get totalEnCours(): number {
    return this.consultationsDuJour.filter(
      (creneau: CreneauPlanning) =>
        this.statutCreneau(creneau) ===
        'EN_COURS'
    ).length;
  }


  get totalAVenir(): number {
    return this.consultationsDuJour.filter(
      (creneau: CreneauPlanning) =>
        this.statutCreneau(creneau) ===
        'A_VENIR'
    ).length;
  }


  get pourcentageAvancement(): number {
    const rendezVous =
      this.consultationsDuJour.filter(
        (creneau: CreneauPlanning) =>
          !creneau.disponible
      );

    if (rendezVous.length === 0) {
      return 0;
    }

    return Math.round(
      (
        this.totalTermines /
        rendezVous.length
      ) * 100
    );
  }


  /*
   * NAVIGATION PAR DATE
   */

  jourPrecedent(): void {
    const date = new Date(
      `${this.dateSelectionnee}T12:00:00`
    );

    date.setDate(date.getDate() - 1);

    this.dateSelectionnee =
      this.formatDateLocale(date);
  }


  jourSuivant(): void {
    const date = new Date(
      `${this.dateSelectionnee}T12:00:00`
    );

    date.setDate(date.getDate() + 1);

    this.dateSelectionnee =
      this.formatDateLocale(date);
  }


  aujourdHui(): void {
    this.dateReference = new Date();

    this.dateSelectionnee =
      this.formatDateLocale(
        this.dateReference
      );

    this.genererSemaine(
      this.dateReference
    );
  }


  changerDate(date: string): void {
    if (!date) {
      return;
    }

    this.dateSelectionnee = date;

    const nouvelleDate = new Date(
      `${date}T12:00:00`
    );

    this.dateReference = nouvelleDate;
    this.genererSemaine(nouvelleDate);
  }


  get titreDateSelectionnee(): string {
    const date = new Date(
      `${this.dateSelectionnee}T12:00:00`
    );

    return new Intl.DateTimeFormat(
      'fr-FR',
      {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }
    ).format(date);
  }


  /*
   * VUE SEMAINE
   */

  semainePrecedente(): void {
    const date = new Date(
      this.dateReference
    );

    date.setDate(
      date.getDate() - 7
    );

    this.dateReference = date;
    this.genererSemaine(date);
  }


  semaineSuivante(): void {
    const date = new Date(
      this.dateReference
    );

    date.setDate(
      date.getDate() + 7
    );

    this.dateReference = date;
    this.genererSemaine(date);
  }


  private genererSemaine(
    reference: Date
  ): void {
    const lundi = new Date(reference);

    const jour = lundi.getDay();

    const difference =
      jour === 0
        ? -6
        : 1 - jour;

    lundi.setDate(
      lundi.getDate() + difference
    );

    lundi.setHours(12, 0, 0, 0);

    this.jours = Array.from(
      { length: 7 },
      (_, index: number): JourPlanning => {
        const date = new Date(lundi);

        date.setDate(
          lundi.getDate() + index
        );

        return {
          date:
            this.formatDateLocale(date),

          nom:
            new Intl.DateTimeFormat(
              'fr-FR',
              { weekday: 'short' }
            ).format(date),

          numero:
            new Intl.DateTimeFormat(
              'fr-FR',
              { day: '2-digit' }
            ).format(date),

          mois:
            new Intl.DateTimeFormat(
              'fr-FR',
              { month: 'short' }
            ).format(date)
        };
      }
    );
  }


  estAujourdhui(date: string): boolean {
    return (
      date ===
      this.formatDateLocale(new Date())
    );
  }


  creneauxDuJour(
    date: string
  ): CreneauPlanning[] {
    return this.creneauxPlanning
      .filter(
        (creneau: CreneauPlanning) =>
          creneau.date === date
      )
      .sort(
        (
          a: CreneauPlanning,
          b: CreneauPlanning
        ) =>
          a.heureDebut.localeCompare(
            b.heureDebut
          )
      );
  }


  get heures(): number[] {
    return Array.from(
      {
        length:
          this.heureMax -
          this.heureMin +
          1
      },
      (_, index: number) =>
        this.heureMin + index
    );
  }


  get hauteurPlanning(): number {
    return (
      (
        this.heureMax -
        this.heureMin
      ) *
      this.hauteurHeure
    );
  }


  /*
   * FORMULAIRE DE PLAGE
   */

  afficherFormulaire(): void {
    this.x = 2;
    this.idEdition = null;
    this.erreur = '';

    this.date =
      this.dateSelectionnee;

    this.heureDebut = '';
    this.heureFin = '';
    this.duree = 30;
  }


  afficherListe(): void {
    this.x = 1;
    this.idEdition = null;
    this.erreur = '';

    this.charger();
  }


  get nbCreneaux(): number {
    if (
      !this.heureDebut ||
      !this.heureFin ||
      this.duree <= 0
    ) {
      return 0;
    }

    const debut =
      this.heureEnMinutes(
        this.heureDebut
      );

    const fin =
      this.heureEnMinutes(
        this.heureFin
      );

    if (fin <= debut) {
      return 0;
    }

    return Math.floor(
      (fin - debut) /
      Number(this.duree)
    );
  }

enregistrer(): void {
  this.erreur = '';
  if (
    !this.date ||
    !this.heureDebut ||
    !this.heureFin
  ) {
    this.erreur = 'La date et les horaires sont obligatoires.';
    return;
  }

  const maintenant = new Date();
  const dateDebut = new Date(`${this.date}T${this.heureDebut}`);
  const dateFin = new Date(`${this.date}T${this.heureFin}`);

  if (dateDebut < maintenant || dateFin < maintenant) {
    this.erreur = "La date et l'heure de début ou de fin doivent être supérieures ou égales à maintenant.";
    return;
  }

  const debut = this.heureEnMinutes(
    this.heureDebut
  );
  const fin = this.heureEnMinutes(
    this.heureFin
  );

  if (fin <= debut) {
    this.erreur = "L'heure de fin doit être après l'heure de début.";
    return;
  }
  // Pause déjeuner : aucun créneau entre 12:00 et 14:00
const debutPause = 12 * 60;
const finPause = 14 * 60;

if (debut < finPause && fin > debutPause) {
  this.erreur = 'Les horaires entre 12:00 et 14:00 sont réservés à la pause. Choisissez une plage avant 12:00 ou après 14:00.';
  return;}

  if (
    Number(this.duree) <= 0
  ) {
    this.erreur = 'La durée doit être supérieure à zéro.';
    return;
  }

  if (this.medecinId === null) {
    this.erreur = "L'identifiant du médecin est obligatoire.";
    return;
  }

  const body: PlageBody = {
    date: this.date,
    heureDebut: this.normaliserHeure(
      this.heureDebut
    ),
    heureFin: this.normaliserHeure(
      this.heureFin
    ),
    dureeCreneau: Number(this.duree),
    medecinId: this.medecinId
  };

  this.chargement = true;
  const requete =
    this.idEdition === null
      ? this.plageService.creer(body)
      : this.plageService.modifier(
          this.idEdition,
          body
        );

  requete.subscribe({
    next: () => {
      this.chargement = false;
      this.idEdition = null;
      this.x = 1;
      this.charger();
    },
    error: erreur => {
      console.error(
        'Erreur enregistrement :',
        erreur
      );
      this.chargement = false;
      this.erreur = this.messageErreur(
        erreur,
        'plage horaire existe deja'
      );
    }
  });
}
peutSupprimerCreneau(creneau: CreneauPlanning): boolean {

  return (
    creneau.disponible === true ||
    (
      new Date(`${creneau.date}T${creneau.heureFin}`) <
      new Date()
    )
  );
}

supprimerCreneau(creneau: CreneauPlanning): void {

  const heureDebut = creneau.heureDebut.slice(0, 5);
  const heureFin = creneau.heureFin.slice(0, 5);

  const confirmation = confirm(
    `Voulez-vous vraiment supprimer le créneau de ${heureDebut} à ${heureFin} ?`
  );

  if (!confirmation) {
    return;
  }

  this.agendaService.supprimerCreneau(creneau.id).subscribe({
    next: () => {
      this.charger();
    },

    error: (err) => {
      console.error(err);
      this.erreur = 'Erreur lors de la suppression du créneau.';
    }
  });
}


  selectionnerCreneau(
    creneau: CreneauPlanning
  ): void {
    const plage =
      this.plages.find(
        (element: PlageApi) =>
          element.id ===
          creneau.plageId
      );

    if (!plage) {
      this.erreur =
        'La plage horaire est introuvable.';

      return;
    }

    this.idEdition = plage.id;

    this.date = plage.date;

    this.heureDebut =
      plage.heureDebut.slice(0, 5);

    this.heureFin =
      plage.heureFin.slice(0, 5);

    this.duree =
      this.dureeCreneau(creneau);

    this.x = 2;
  }


  /*
   * FICHE PATIENT
   */ouvrirFichePatient(rdv: any): void {
  const patientId = rdv?.patientId;
  if (!patientId) {
    return;
  }

  this.agendaService.getPatientById(patientId).subscribe({
    next: (patient: any) => {
      console.log('Patient reçu :', patient);
      console.log('RDV / Créneau reçu :', rdv);

      const ageCalcule =
        patient?.age ??
        (patient?.dateNaissance
          ? Math.floor((Date.now() - +new Date(patient.dateNaissance)) / 31557600000)
          : null);

      const dateRdv =
        rdv?.dateCreneau ??
        rdv?.date ??
        rdv?.dateReservation ??
        '';

      const heureBrute =
        rdv?.heureCreneau ??
        rdv?.heureDebut ??
        rdv?.heure ??
        '';

      const resumeTexte =
        rdv?.resumeChatbot ??
        rdv?.resume ??
        undefined;

      this.patientSelectionne = {
        id: patient?.id ?? patientId,
        age: this.calculerAge(patient),
        nomComplet:
          `${patient?.prenom ?? ''} ${patient?.nom ?? ''}`.trim() ||
          `${rdv?.patientPrenom ?? ''} ${rdv?.patientNom ?? ''}`.trim() ||
          'Patient',
        telephone: patient?.telephone ?? rdv?.patientTelephone ?? undefined,
        email: patient?.email ?? undefined,
        resumeSymptomes: resumeTexte,
        orientation:
          rdv?.specialiteRecommandee ??
          rdv?.specialite ??
          patient?.specialiteRecommandee ??
          undefined,
        rendezVous: [
          {
            id: rdv?.rendezVousId ?? rdv?.id ?? 0,
            date: dateRdv,
            heure: heureBrute ? String(heureBrute).slice(0, 5) : '',
            confirme: rdv?.confirme ?? true,
            resume: resumeTexte,
            typeConsultation: rdv?.typeSoin ?? rdv?.typeConsultation ?? 'Consultation'
          }
        ]
      };

      this.x = 3;
    },
    error: (err) => {
      console.error('Erreur chargement fiche patient :', err);
    }
  });
}

private calculerAge(patient: any): number | undefined {
    if (typeof patient?.age === 'number' && patient.age > 0) {
      return patient.age;
    }

    const rawDate =
      patient?.dateNaissance ??
      patient?.date_naissance ??
      patient?.dateDeNaissance ??
      patient?.naissance ??
      null;

    if (!rawDate) {
      return undefined;
    }

    const naissance = new Date(rawDate);
    if (Number.isNaN(naissance.getTime())) {
      return undefined;
    }

    const aujourdHui = new Date();
    let age = aujourdHui.getFullYear() - naissance.getFullYear();
    const moisDiff = aujourdHui.getMonth() - naissance.getMonth();

    if (moisDiff < 0 || (moisDiff === 0 && aujourdHui.getDate() < naissance.getDate())) {
      age--;
    }

    return age >= 0 ? age : undefined;
  }



  retourPlanning(): void {
    this.patientSelectionne = null;
    this.x = 1;
  }


  get initialesPatient(): string {
    console.log(this.patientSelectionne)
    const nom =
      this.patientSelectionne
        ?.nomComplet
        ?.trim();

    if (!nom) {
      return 'P';
    }

    return nom
      .split(/\s+/)
      .slice(0, 2)
      .map(
        (partie: string) =>
          partie
            .charAt(0)
            .toUpperCase()
      )
      .join('');
  }





  modifierPatient(): void {
    console.log(
      'Patient à modifier :',
      this.patientSelectionne
    );
  }


  nouveauPatient(): void {
    console.log('Nouveau patient');
  }


  ajouterDiagnostic(): void {
    console.log(
      'Ajouter un diagnostic au patient :',
      this.patientSelectionne
    );
  }






creneauConfirme(creneau: CreneauPlanning): boolean {
  return creneau.confirme === true;
}


get totalLibres(): number {
  return this.creneauxPlanning.filter(
    (creneau: CreneauPlanning) =>
      !this.rendezVousConfirme(creneau)
  ).length;
}

get totalRendezVousConfirmes(): number {
  return this.creneauxPlanning.filter(
    (creneau: CreneauPlanning) =>
      this.rendezVousConfirme(creneau)
  ).length;
}

get totalReserves(): number {
  return this.creneauxPlanning.filter(
    (creneau: CreneauPlanning) =>
      this.creneauConfirme(creneau)
  ).length;
}

get totalRendezVousConfirmesDuJour(): number {
  return this.consultationsDuJour.filter(
    (creneau: CreneauPlanning) =>
      this.rendezVousConfirme(creneau)
  ).length;
}
 

  dureeCreneau(
    creneau: CreneauApi
  ): number {
    return (
      this.heureEnMinutes(
        creneau.heureFin
      ) -
      this.heureEnMinutes(
        creneau.heureDebut
      )
    );
  }


  private heureEnMinutes(
    heure: string
  ): number {
    const [
      heures,
      minutes
    ] = heure
      .split(':')
      .map(Number);

    return (
      (heures ?? 0) * 60 +
      (minutes ?? 0)
    );
  }


  private normaliserHeure(
    heure: string
  ): string {
    return heure.length === 5
      ? `${heure}:00`
      : heure;
  }


  private formatDateLocale(
    date: Date
  ): string {
    const annee =
      date.getFullYear();

    const mois =
      String(
        date.getMonth() + 1
      ).padStart(2, '0');

    const jour =
      String(
        date.getDate()
      ).padStart(2, '0');

    return `${annee}-${mois}-${jour}`;
  }


  private messageErreur(
    erreur: any,
    messageParDefaut: string
  ): string {
    if (
      typeof erreur?.error ===
      'string'
    ) {
      return erreur.error;
    }

    return (
      erreur?.error?.message ??
      messageParDefaut
    );
  }


  /*
   * DÉCONNEXION
   */

  logout(): void {
    if (this.deconnexionEnCours) {
      return;
    }

    this.deconnexionEnCours = true;

    this.authservice.logout().subscribe({
      next: () => {
        this.deconnexionEnCours = false;

        localStorage.removeItem('user');
        localStorage.removeItem('token');

        this.router.navigateByUrl('/login');
      },

      error: erreur => {
        console.error(
          'Erreur de déconnexion :',
          erreur
        );

        this.deconnexionEnCours = false;

        localStorage.removeItem('user');
        localStorage.removeItem('token');

        this.router.navigateByUrl('/login');
      }
    });
  }
}