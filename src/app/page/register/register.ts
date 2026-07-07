import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from "@angular/router";
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnInit {
  username = '';
  email = '';
  password = '';
  confirmPassword = '';
  role = 'user'; // Default role
  driverLicense = ''; // Driver license for driver role
  loading = false;
  error: string | null = null;
  success: string | null = null;
  roles = ['user', 'driver']; // Available roles (admin excluded)

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    // Check if already logged in
  }

  register(): void {
    // Validation
    if (!this.username || !this.email || !this.password || !this.confirmPassword) {
      this.error = 'Please fill in all fields';
      return;
    }

    if (this.role === 'driver' && !this.driverLicense) {
      this.error = 'Driver license is required for driver role';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match';
      return;
    }

    if (this.password.length < 6) {
      this.error = 'Password must be at least 6 characters';
      return;
    }

    this.loading = true;
    this.error = null;
    this.success = null;

    const userData = {
      username: this.username,
      email: this.email,
      password: this.password,
      role: this.role,
      driver_license: this.role === 'driver' ? this.driverLicense : null
    };

    this.apiService.registerUser(userData).subscribe({
      next: (response) => {
        this.loading = false;
        this.success = 'Registration successful! Redirecting to login...';
        console.log('Registration successful:', response);
        // Redirect to login
        setTimeout(() => {
          this.router.navigate(['/getstarted']);
        }, 1500);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error || 'Registration failed. Please try again.';
        console.error('Registration error:', err);
      }
    });
  }
}
