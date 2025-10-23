import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from "./header/header";
import { Loginpage } from "./loginpage/loginpage";
import { Employeelist } from "./employeelist/employeelist";
import { EmployeeDetails } from "./employee-details/employee-details";
import { NewEmployee } from "./new-employee/new-employee";

@Component({
  selector: 'app-root',
  imports: [Header, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('percept-solutions-pmo');
}
