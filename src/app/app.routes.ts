import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { AdminLayout } from './components/admin-layout/admin-layout';
import { InscriptionMedecin } from './components/inscription-medecin/inscription-medecin';
import { MedecinHome } from './components/medecin-home/medecin-home';
import { Demandes } from './components/demandes/demandes';
import { ForgotPassword } from './forgot-password/forgot-password';
import { PageAdmin } from './page-admin/page-admin';
import { Specialite } from './specialite/specialite';
import { PageMedecin } from './page-medecin/page-medecin';
import { PlageHoraire } from './plage-horaire/plage-horaire';

export const routes: Routes = [
    {path:'login',component:Login},
    {path:'',component:Login},
    {path:'admin',component:PageAdmin,
        children: [
      //{ path: '', pathMatch: 'full', redirectTo: 'demandes' },
      { path: 'demandes', component: Demandes },
      {path:'',component: Specialite}
      
      
    ],
    },
    {path:'medecin',component:PlageHoraire,
    },
    {path:'inscription-medecin',component:InscriptionMedecin},
    {path:'medecin',component:MedecinHome},
    {path:'mot-de-passe-oublie',component:ForgotPassword}
    
];
