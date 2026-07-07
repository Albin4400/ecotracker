import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin implements OnInit {
  activeTab = 'dashboard';
  loading = false;
  successMsg: string | null = null;
  errorMsg: string | null = null;

  stats = {
    total_users: 0,
    total_drivers: 0,
    plastic_pickups: 0,
    ewaste_pickups: 0,
    geoclean_requests: 0,
    recent_pickups: [] as any[]
  };

  allPickups: any[] = [];
  scheduledPickups: any[] = []; // type = 'plastic' or 'ewaste'
  geocleanRequests: any[] = []; // type = 'geoclean'
  users: any[] = [];
  drivers: any[] = [];
  reports: any[] = [];

  // Temporary container for selected driver IDs per request
  selectedDrivers: { [key: number]: number } = {};

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    this.loadAllData();
  }

  loadAllData(): void {
    this.loading = true;
    this.errorMsg = null;

    // 1. Fetch Stats
    this.apiService.getPickupStats().subscribe({
      next: (data) => {
        this.stats = data;
      },
      error: (err) => {
        this.errorMsg = 'Failed to load dashboard stats.';
        console.error('Error fetching stats:', err);
      }
    });

    // 2. Fetch Pickups
    this.apiService.getPickups().subscribe({
      next: (data) => {
        this.allPickups = data;
        this.scheduledPickups = data.filter((p: any) => p.type === 'plastic' || p.type === 'ewaste');
        this.geocleanRequests = data.filter((p: any) => p.type === 'geoclean');
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = 'Failed to load pickup requests.';
        console.error('Error fetching pickups:', err);
      }
    });

    // 3. Fetch Users
    this.apiService.getUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.drivers = data.filter((u: any) => u.role === 'driver');
      },
      error: (err) => {
        if (!this.errorMsg) {
          this.errorMsg = 'Failed to load users.';
        }
        console.error('Error fetching users:', err);
      }
    });

    // 4. Fetch Reports (Illegal Dumping)
    this.apiService.getReports().subscribe({
      next: (data) => {
        this.reports = data;
      },
      error: (err) => {
        if (!this.errorMsg) {
          this.errorMsg = 'Failed to load reports.';
        }
        console.error('Error fetching reports:', err);
      }
    });
  }

  switchTab(tab: string): void {
    this.activeTab = tab;
    if (tab === 'logout') {
      this.logout();
    } else {
      this.loadAllData();
    }
  }

  assignDriver(pickupId: number): void {
    const driverId = this.selectedDrivers[pickupId];
    if (!driverId) {
      alert('Please select a driver first.');
      return;
    }

    this.loading = true;
    this.apiService.assignDriver(pickupId, driverId).subscribe({
      next: () => {
        this.successMsg = 'Driver assigned successfully!';
        setTimeout(() => this.successMsg = null, 3000);
        this.loadAllData();
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.error || 'Failed to assign driver.';
        setTimeout(() => this.errorMsg = null, 4000);
        console.error('Driver assignment error:', err);
      }
    });
  }

  deleteUser(userId: number): void {
    if (!confirm('Are you sure you want to delete this user?')) return;

    this.loading = true;
    this.apiService.deleteUser(userId).subscribe({
      next: () => {
        this.successMsg = 'User deleted successfully.';
        setTimeout(() => this.successMsg = null, 3000);
        this.loadAllData();
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = 'Failed to delete user.';
        setTimeout(() => this.errorMsg = null, 4000);
        console.error('Error deleting user:', err);
      }
    });
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/home']);
  }
}
