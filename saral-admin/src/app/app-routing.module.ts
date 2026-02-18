import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BlogdetailComponent } from './adminpanel/blogdetail/blogdetail.component';

const routes: Routes = [
  {
    path:'',
   redirectTo: 'auth',
     pathMatch:'full'
  },
  {
    path:'auth',
    loadChildren: ()=>
      import('./main/auth/auth.module').then(m =>m.AuthModule)
  },
  {
    path:'adminpanel',
    loadChildren: ()=>
      import('./adminpanel/adminpanel.module').then(m =>m.AdminpanelModule)
  },
  { path: 'blog/:slug',
     component: BlogdetailComponent
     }

  
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
