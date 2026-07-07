import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from "@angular/router";
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  email = '';
  password = '';
  loading = false;
  error: string | null = null;
  success: string | null = null;

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    const userStr = localStorage.getItem('user');
    if (!userStr) return;

    try {
      const user = JSON.parse(userStr);
      const role = user?.role;
      if (role === 'admin') {
        this.router.navigate(['/admin']);
      } else if (role === 'driver') {
        this.router.navigate(['/driver']);
      } else {
        this.router.navigate(['/home']);
      }
    } catch {
      localStorage.removeItem('user');
    }
  }

  login(): void {
    if (!this.email || !this.password) {
      this.error = 'Please enter email and password';
      return;
    }

    this.loading = true;
    this.error = null;
    this.success = null;

    const credentials = {
      email: this.email,
      password: this.password
    };

    this.apiService.login(credentials).subscribe({
      next: (response) => {
        this.loading = false;
        this.success = 'Login successful!';
        console.log('Login successful:', response);
        // Store user data in localStorage
        localStorage.setItem('user', JSON.stringify(response.user));
        
        // Redirect based on user role
        setTimeout(() => {
          const userRole = response.user?.role;
          if (userRole === 'admin') {
            this.router.navigate(['/admin']);
          } else if (userRole === 'driver') {
            this.router.navigate(['/driver']);
          } else {
            this.router.navigate(['/home']);
          }
        }, 1500);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error || 'Login failed. Please try again.';
        console.error('Login error:', err);
      }
    });
  }
}
