import { Component } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmployeeDetailsService } from '../services/employee-details-service';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-employee-details',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './employee-details.html',
  styleUrl: './employee-details.css',
})
export class EmployeeDetails {
  employee: any = {};
  employeeId!: number;
  mainAccountsId: number | null = null;
  mainAccounts: any[] = [];
  endClients: any[] = [];
  passTypes: any[] = [];
  joiningDates: string[] = [];

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router,
    private empdetailService: EmployeeDetailsService
  ) {}

  ngOnInit() {
    this.employeeId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadDropdownData();
    this.getEmployeeDetails(this.employeeId);
  }

  /** Fetch dropdown data dynamically */
  loadDropdownData() {
    // Fetch main accounts
    this.http.get(`http://127.0.0.1:8000/main_accounts/`).subscribe({
      next: (data: any) => (this.mainAccounts = data),
      error: (err) => console.error('Error fetching main clients:', err),
    });

    // Fetch end clients
    // this.http.get(`http://127.0.0.1:8000/api/end_clients/${this.employeeId}`).subscribe({
    //   next: (data: any) => (this.endClients = data),
    //   error: (err) => console.error('Error fetching end clients:', err),
    // });

    // Fetch pass types
    this.http.get('http://127.0.0.1:8000/pass_type/').subscribe({
      next: (data: any) => (this.passTypes = data),
      error: (err) => console.error('Error fetching pass types:', err),
    });

    // Example static joining dates (you can load from API if needed)
    this.joiningDates = ['2021-01-10', '2022-05-20', '2023-03-12'];
  }
  /** Fetch selected employee details */
  getEmployeeDetails(employeeId: number) {
    this.http.get(`http://127.0.0.1:8000/employee/${this.employeeId}/`).subscribe({
      next: (data: any) => {
        this.employee = data;
      },
      error: (err) => console.error('Error fetching employee:', err),
    });
  }

  onMainAccountChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const mainAccountId = Number(selectElement.value);
    if (!isNaN(mainAccountId)) {
      this.mainAccountsId = mainAccountId;
      this.http.get(`http://127.0.0.1:8000/api/end_clients/${this.mainAccountsId}`).subscribe({
        next: (data: any) => (this.endClients = data),
        error: (err) => console.error('Error fetching end clients:', err),
      });
    }
  }

  /** Update employee data */
  saveEmployee() {
    this.http
      .put(`http://127.0.0.1:8000/update_employee/${this.employeeId}/`, this.employee)
      .subscribe({
        next: () => {
          alert('Employee updated successfully!');
          this.router.navigate(['/employeelist']);
        },
        error: (err) => console.error('Error updating employee:', err),
      });
  }

  goBack() {
    this.router.navigate(['/employeelist']);
  }
}
