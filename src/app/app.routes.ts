import { Routes } from '@angular/router';
import { Loginpage } from './loginpage/loginpage';
import { Employeelist } from './employeelist/employeelist';
import { EmployeeDetails } from './employee-details/employee-details';
import { NewEmployee } from './new-employee/new-employee';
import { Timesheet } from './timesheet/timesheet';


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
  { path: 'newemployee', component: NewEmployee },

  {
    path: 'employeedetails',
    component: EmployeeDetails,
  },
  {
    path:'timesheet',
    component: Timesheet
  },
  { path: '**', redirectTo: 'login' },
];
