import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { employeeType } from '../employee.model';
import { FormsModule } from '@angular/forms';
import { EmployeeDetailsService } from '../services/employee-details-service';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-new-employee',
  imports: [CommonModule, FormsModule],
  templateUrl: './new-employee.html',
  styleUrl: './new-employee.css',
})
export class NewEmployee implements OnInit {
  employee: any = {};
  id: string | null = null;
  mainAccounts: any[] = [];
  endClients: any[] = [];
  passTypes: any[] = [];
  joiningDates: string[] = [];
  constructor(
    private empdetailservice: EmployeeDetailsService,
    private router: Router,
    private httpclient: HttpClient
  ) {}
  ngOnInit(): void {
    this.loadDropdownData();
  }

  addNewEmployee() {
    this.httpclient.post('http://127.0.0.1:8000/add-employee/', this.employee).subscribe({
      next: (response) => {
        alert('New employee added successfully!');
        this.router.navigate(['/employeelist']);
      },
      error: (err) => {
        console.error('Error adding employee:', err);
        alert('Failed to add employee. Please try again.');
      },
    });
  }
  /** Fetch dropdown data dynamically */
  loadDropdownData() {
    // Fetch main accounts
    this.empdetailservice.getEmployee().subscribe({
      next: (data: any) => (this.mainAccounts = data),
      error: (err) => console.error('Error fetching main clients:', err),
    });

    // Fetch end clients
    this.httpclient.get(`http://127.0.0.1:8000/api/end-clients/${this.id}`).subscribe({
      next: (data: any) => (this.endClients = data),
      error: (err) => console.error('Error fetching end clients:', err),
    });

    // Fetch pass types
    this.httpclient.get('http://127.0.0.1:8000/pass_type/').subscribe({
      next: (data: any) => (this.passTypes = data),
      error: (err) => console.error('Error fetching pass types:', err),
    });

    // Example static joining dates (you can load from API if needed)
    this.joiningDates = ['2021-01-10', '2022-05-20', '2023-03-12'];
  }
}
