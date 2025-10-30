import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from '../services/auth-service';

@Component({
  selector: 'app-loginpage',
  standalone: true,  // ✅ required for standalone component
  imports: [FormsModule, RouterOutlet],
  templateUrl: './loginpage.html',
  styleUrls: ['./loginpage.css'], // ✅ should be plural: styleUrls (not styleUrl)
})
export class Loginpage {
  username: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(private authService: AuthService, private router: Router) {}

  onLogin() {
    this.errorMessage = '';

    this.authService.login(this.username, this.password).subscribe({
      next: (response: any) => {
        // ✅ AuthService already handles localStorage for token, userId, and username
        console.log('✅ Login success:', response);

        // Navigate after successful login
        this.router.navigate(['/employeelist']);
      },
      error: (error) => {
        console.error('❌ Login failed:', error);
        this.errorMessage = 'Invalid username or password';
      },
    });
  }
}
