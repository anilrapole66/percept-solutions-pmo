import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private apiUrl = 'http://127.0.0.1:8000/employee_list/';

  constructor(private httpClient: HttpClient) {}

  getEmployees(): Observable<any[]> {
    return this.httpClient.get<any[]>(`${this.apiUrl}`);
  }
  
}
