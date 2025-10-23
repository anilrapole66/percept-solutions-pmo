import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class EmployeeDetailsService {
  private employeeData: any = null;
  full_name: string | null= null;
  private apiUrl = 'http://127.0.0.1:8000/employee';
  constructor(private httpClient: HttpClient) {}

  setEmployee() {
    return this.httpClient.get(`http://127.0.0.1:8000/add-employee/`);
  }

  getEmployee() {
    return this.httpClient.get(`http://127.0.0.1:8000/main-accounts/`);
  }
  getEmployeeDetails() {
    return this.httpClient.get<any[]>(`${this.apiUrl}/${this.full_name}/`);
  }
  
}
