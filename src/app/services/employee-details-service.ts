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
    return this.httpClient.post(`${this.baseUrl}/add_employee/`, this.employee);
  }

  getEmployee() {
    return this.httpClient.get(`http://127.0.0.1:8000/main_accounts/`);
  }
  getEmployeeDetails() {
    return this.httpClient.get<any[]>(`${this.baseUrl}/employee/`);
  }

}
