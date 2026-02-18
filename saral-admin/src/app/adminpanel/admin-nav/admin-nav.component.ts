import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/service/auth.service';

@Component({
  selector: 'app-admin-nav',
  templateUrl: './admin-nav.component.html',
  styleUrls: ['./admin-nav.component.scss']
})
export class AdminNavComponent {
  constructor(private router: Router, private authService: AuthService) {}
 logout() {
    this.authService.logout();
     this.router.navigate(['/login']);
  }
  
}
