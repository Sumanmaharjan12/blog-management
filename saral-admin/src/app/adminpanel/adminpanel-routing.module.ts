import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminCategoryComponent } from './admin-category/admin-category.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { AdminNavComponent } from './admin-nav/admin-nav.component';
import { AdminpostComponent } from './adminpost/adminpost.component';
import { BlogComponent } from './blog/blog.component';
import { BlogdetailComponent } from './blogdetail/blogdetail.component';
import { NewpostComponent } from './newpost/newpost.component';

const routes: Routes = [
   {
    path: '',
    component: AdminNavComponent, // This is your current page with sidebar
    children: [
      {
        path: 'dashboard',
        component: AdminDashboardComponent 
      },
      {
        path:'post',
        component: AdminpostComponent
      },
      {
        path:'category',
        component: AdminCategoryComponent
      },
      {
        path:'newpost',
        component: NewpostComponent
      },
       {
        path:'blog',
        component: BlogComponent
      },
      {
        path:'blog/:slug',
        component: BlogdetailComponent
      }
      
      // other routes...
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminpanelRoutingModule { }
