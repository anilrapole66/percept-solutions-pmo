import { Component } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../environments/enivornment';

@Component({
  selector: 'app-employee-details',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './employee-details.html',
  styleUrl: './employee-details.css',
})
export class EmployeeDetails {
  employee: any = {};
  employeeId!: number;
  mainAccounts: any[] = [];
  endClients: any[] = [];
  passTypes: any[] = [];
  isLoading: boolean = true; // for UX (optional)

  private baseUrl = environment.apiBaseUrl;

  constructor(private route: ActivatedRoute, private http: HttpClient, private router: Router) {}

  ngOnInit() {
    this.employeeId = Number(this.route.snapshot.paramMap.get('id'));
    this.getEmployeeDetails(this.employeeId);
  }

  /** Step 1️⃣ - Get Employee Details First */
  getEmployeeDetails(employeeId: number) {
    this.http.get(`${this.baseUrl}/employee_details/${employeeId}/`).subscribe({
      next: (data: any) => {
        this.employee = data;
        console.log('✅ Employee loaded:', this.employee);

        // After getting employee → load dropdowns
        this.loadDropdownData();
      },
      error: (err) => console.error('Error fetching employee details:', err),
    });
  }

  /** Step 2️⃣ - Load dropdown data after employee is loaded */
 loadDropdownData() {
  Promise.all([
    this.http.get(`${this.baseUrl}/Main_Clients/`).toPromise(),
    this.http.get(`${this.baseUrl}/pass_types/`).toPromise(),
  ])
    .then(([mainAccountsData, passTypesData]: any) => {
      this.mainAccounts = mainAccountsData;
      this.passTypes = passTypesData;

      // 🟢 Map main_account_name → id
      const matchedMain = this.mainAccounts.find(
        (m) => m.name === this.employee.main_account_name
      );
      if (matchedMain) this.employee.main_account = matchedMain.id;

      // 🟢 Map pass_type_name → id (if exists in employee)
      if (this.employee.pass_type_name) {
        const matchedPass = this.passTypes.find(
          (p) => p.migrant_name === this.employee.pass_type_name
        );
        if (matchedPass) this.employee.pass_type = matchedPass.id;
      }

      // 🟢 Load end clients after main account
      if (this.employee.main_account) {
        this.loadEndClients(this.employee.main_account, () => {
          const matchedEnd = this.endClients.find(
            (c) => c.name === this.employee.end_client_name
          );
          if (matchedEnd) this.employee.end_client = matchedEnd.id;
        });
      }
    })
    .catch((err) => console.error('Error loading dropdowns:', err));
}


  /** Load end clients dynamically */
  loadEndClients(mainAccountId: number, callback?: () => void) {
    this.http.get(`${this.baseUrl}/end_clients/${mainAccountId}/`).subscribe({
      next: (data: any) => {
        this.endClients = data;
        if (callback) callback(); // run mapping after load
      },
      error: (err) => console.error('Error fetching end clients:', err),
    });
  }

  /** Step 3️⃣ - Handle Main Account change manually */
  onMainAccountChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const mainAccountId = Number(selectElement.value);
    if (!isNaN(mainAccountId)) {
      this.employee.main_account = mainAccountId;
      this.loadEndClients(mainAccountId);
      this.employee.end_client = null;
    }
  }

  /** Comparison helper for ngModel binding */
  compareById(o1: any, o2: any): boolean {
    return o1 === o2;
  }

  /** Save employee updates */
  saveEmployee() {
    this.http.put(`${this.baseUrl}/employees/${this.employeeId}/update/`, this.employee).subscribe({
      next: () => {
        alert('✅ Employee updated successfully!');
        this.router.navigate(['/employeelist']);
      },
      error: (err) => console.error('Error updating employee:', err),
    });
  }

  goBack() {
    this.router.navigate(['/employeelist']);
  }
}
