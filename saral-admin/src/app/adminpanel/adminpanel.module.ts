import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgChartsModule } from 'ng2-charts';
import { QuillModule } from 'ngx-quill';
import { AdminCategoryComponent } from './admin-category/admin-category.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { AdminNavComponent } from './admin-nav/admin-nav.component';
import { AdminpanelRoutingModule } from './adminpanel-routing.module';
import { AdminpostComponent } from './adminpost/adminpost.component';
import { NewpostComponent } from './newpost/newpost.component';
import Quill from 'quill';
import { BlogComponent } from './blog/blog.component';
import { BlogdetailComponent } from './blogdetail/blogdetail.component';



@NgModule({
  declarations: [
    AdminNavComponent,
    AdminDashboardComponent,
    AdminpostComponent,
    AdminCategoryComponent,
    NewpostComponent,
    BlogComponent,
    BlogdetailComponent
  ],
  imports: [
    CommonModule,
    AdminpanelRoutingModule,
    NgChartsModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
   QuillModule.forRoot(),
  ]
})
export class AdminpanelModule { }
