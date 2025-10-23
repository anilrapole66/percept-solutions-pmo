import { Routes } from '@angular/router';
import { Loginpage } from './loginpage/loginpage';
import { Employeelist } from './employeelist/employeelist';
import { EmployeeDetails } from './employee-details/employee-details';
import { NewEmployee } from './new-employee/new-employee';


export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: Loginpage,
  },
  {
    path: 'employeelist',
    component: Employeelist,
  },
  {
    path: 'newemployee',
    component: NewEmployee,
  },
  {
    path: 'employeedetails',
    component: EmployeeDetails,
  },
  { path: '**', redirectTo: 'login' },
];
