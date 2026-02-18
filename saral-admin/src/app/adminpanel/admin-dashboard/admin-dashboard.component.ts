import { Component } from '@angular/core';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent {
   lineChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        data: [10, 20, 30, 25, 40, 35],
        label: 'Views',
        fill: false,
        borderColor: '#3b82f6',
        tension: 0.3
      }
    ]
  };

  lineChartOptions = {
    responsive: true,
  };

  lineChartType: any = 'line';

}
