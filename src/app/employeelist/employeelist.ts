import { Component, ElementRef, ViewChild } from '@angular/core';
import { EmployeeService } from '../services/employee-service';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { EmployeeDetailsService } from '../services/employee-details-service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/enivornment';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-employeelist',
  imports: [CommonModule, RouterLink,FormsModule],
  templateUrl: './employeelist.html',
  styleUrl: './employeelist.css',
})
export class Employeelist {
  employees: any[] = [];
   @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

   private baseUrl = environment.apiBaseUrl;

  constructor(
  private http: HttpClient,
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
  // Trigger hidden file input
  triggerFileInput() {
    this.fileInput.nativeElement.click();
  } 
   // Handle file selection
  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      this.uploadExcel(file);
    }
  }

  // Upload to backend
  uploadExcel(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const uploadUrl = 'http://127.0.0.1:8000/upload_employee_excel/';

    this.http.post(uploadUrl, formData).subscribe({
      next: (response) => {
        alert('✅ File uploaded successfully!');
        console.log('Upload success:', response);
      },
      error: (err) => {
        alert('❌ Upload failed. Please try again.');
        console.error('Upload error:', err);
      },
    });
  }
}
