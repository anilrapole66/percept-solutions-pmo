import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from '../services/auth-service';

@Component({
  selector: 'app-loginpage',
  imports: [FormsModule, RouterOutlet],
  templateUrl: './loginpage.html',
  styleUrl: './loginpage.css',
})
export class Loginpage {
  username: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(private authService: AuthService, private router: Router) {}

  onLogin() {
    // debugger
    this.errorMessage = '';
    this.authService.login(this.username, this.password).subscribe({
      next: (response: any) => {
        alert('✅ Login Succesful');
        localStorage.setItem('token', response.token);
        localStorage.setItem('username', this.username);
        this.router.navigate(['/employeelist']); //
      },
      error: () => {
        this.errorMessage = 'Invalid username or password';
      },
    });
  }
}
