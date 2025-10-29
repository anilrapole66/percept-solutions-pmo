import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/enivornment';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private httpClient: HttpClient) {}

  getEmployees(): Observable<any[]> {
    return this.httpClient.get<any[]>(`${this.baseUrl}/employee_list/`);
  }
  
}
