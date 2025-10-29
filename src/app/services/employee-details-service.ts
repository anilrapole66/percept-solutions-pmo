import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../environments/enivornment';

@Injectable({
  providedIn: 'root',
})
export class EmployeeDetailsService {
  employee: any = {};
  private full_name: string | null = null;
  private baseUrl = environment.apiBaseUrl;
  constructor(private httpClient: HttpClient) {}

  setEmployee() {
    return this.httpClient.get(`http://127.0.0.1:8000/add-employee/`);
  }

  getEmployee() {
    return this.httpClient.get(`http://127.0.0.1:8000/main_accounts/`);
  }
  getEmployeeDetails() {
    return this.httpClient.get<any[]>(`${this.baseUrl}/employee/`);
  }
  loadDropdownData() {
    // Fetch main accounts
    return this.httpClient.get<any[]>(`${this.baseUrl}/main_accounts`);
    // Fetch pass types
    return this.httpClient.get<any[]>(`${this.baseUrl}/pass_type/`);
  }
}
