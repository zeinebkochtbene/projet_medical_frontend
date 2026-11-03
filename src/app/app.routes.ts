import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { AdminLayout } from './components/admin-layout/admin-layout';
import { InscriptionMedecin } from './components/inscription-medecin/inscription-medecin';
import { MedecinHome } from './components/medecin-home/medecin-home';
import { Demandes } from './components/demandes/demandes';
import { ForgotPassword } from './forgot-password/forgot-password';

export const routes: Routes = [
    {path:'login',component:Login},
    {path:'',component:Login},
    {path:'admin',component:AdminLayout,
        children: [
      //{ path: '', pathMatch: 'full', redirectTo: 'demandes' },
      { path: 'demandes', component: Demandes },
      
    ],
    },
    {path:'inscription-medecin',component:InscriptionMedecin},
    {path:'medecin',component:MedecinHome},
    {path:'mot-de-passe-oublie',component:ForgotPassword}
    
];
