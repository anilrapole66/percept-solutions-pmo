import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EmployeeDetailsService } from '../services/employee-details-service';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/enivornment';

@Component({
  selector: 'app-new-employee',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './new-employee.html',
  styleUrls: ['./new-employee.css'],
})
export class NewEmployee implements OnInit {
  employee: any = {};
  mainAccountsId: number | null = null;
  mainAccounts: any[] = [];
  endClients: any[] = [];
  passTypes: any[] = [];
  joiningDates: string[] = [];
  
  private baseUrl = environment.apiBaseUrl;

  constructor(
    private empdetailservice: EmployeeDetailsService,
    private router: Router,
    private httpclient: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadMainAccounts();
    this.loadPassTypes();
    this.joiningDates = ['2021-01-10', '2022-05-20', '2023-03-12'];
  }

  /** ✅ Add new employee */
  addNewEmployee() {
    this.httpclient.post(`${this.baseUrl}/add_employee/`, this.employee).subscribe({
      next: () => {
        alert('✅ New employee added successfully!');
        this.router.navigate(['/employeelist']);
      },
      error: (err) => {
        console.error('Error adding employee:', err);
        alert('❌ Failed to add employee. Please try again.');
      },
    });
  }

  /** ✅ Load main accounts on init */
  loadMainAccounts() {
    this.httpclient.get(`${this.baseUrl}/Main_Clients/`).subscribe({
      next: (data: any) => (this.mainAccounts = data),
      error: (err) => console.error('Error fetching main clients:', err),
    });
  }

  /** ✅ Load end clients when main account changes */
  // onMainAccountChange(mainAccountId: number) {
  //   this.mainAccountsId = mainAccountId;
  //   this.httpclient.get(`http://127.0.0.1:8000/api/endclients/?main_client_id=${mainAccountId}`)
  //     .subscribe({
  //       next: (data: any) => (this.endClients = data),
  //       error: (err) => console.error('Error fetching end clients:', err),
  //     });
  // }
  onMainAccountChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const mainAccountId = Number(selectElement.value);
    if (!isNaN(mainAccountId)) {
      this.mainAccountsId = mainAccountId;
      this.httpclient.get(`${this.baseUrl}/end_clients/${this.mainAccountsId}`).subscribe({
        next: (data: any) => (this.endClients = data),
        error: (err) => console.error('Error fetching end clients:', err),
      });
    }
  }

  /** ✅ Load pass types */
  loadPassTypes() {
    this.httpclient.get(`${this.baseUrl}/pass_types/`).subscribe({
      next: (data: any) => (this.passTypes = data),
      error: (err) => console.error('Error fetching pass types:', err),
    });
  }
}
