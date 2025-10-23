import { Component } from '@angular/core';
import { EmployeeService } from '../services/employee-service';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { EmployeeDetailsService } from '../services/employee-details-service';

@Component({
  selector: 'app-employeelist',
  imports: [CommonModule, RouterLink],
  templateUrl: './employeelist.html',
  styleUrl: './employeelist.css',
})
export class Employeelist {
  employees: any[] = [];

  constructor(
    private router: Router,
    private empService: EmployeeService,
    private empdetailService: EmployeeDetailsService
  ) {}
  ngOnInit() {
    this.loadEmployees();

  }

  loadEmployees() {
    this.empService.getEmployees().subscribe({
      next: (data) => (this.employees = data),
      error: (err) => console.error('Error fetching employees:', err),
    });
  }

  onNameClick(emp: any) {
    this.empdetailService.setEmployee();
    this.router.navigate(['/employeedetails']);
  }
}
