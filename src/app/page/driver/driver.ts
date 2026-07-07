import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-driver',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './driver.html',
  styleUrl: './driver.css',
})
export class Driver implements OnInit, OnDestroy {
  driverId: number | null = null;
  driverName = 'Driver';
  assignedPickups: any[] = [];
  geocleanTasks: any[] = [];
  loading = false;
  refreshing = false;
  lastUpdated: string | null = null;
  private pollInterval: any = null;
  successMsg: string | null = null;
  errorMsg: string | null = null;
  activeTab: 'all' | 'geoclean' = 'all';

  stats = {
    assigned: 0,
    completed: 0,
    geoclean: 0,
  };

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user.role === 'driver') {
          this.driverId = user.id;
          this.driverName = user.username || 'Driver';
          this.loadAssignedTasks();
          // Auto-refresh every 10 seconds
          this.pollInterval = setInterval(() => this.loadAssignedTasks(), 10000);
        } else {
          this.router.navigate(['/home']);
        }
      } catch (e) {
        console.error('Error parsing driver user:', e);
        this.router.navigate(['/getstarted']);
      }
    } else {
      this.router.navigate(['/getstarted']);
    }
  }

  switchTab(tab: 'all' | 'geoclean'): void {
    this.activeTab = tab;
  }

  loadAssignedTasks(): void {
    if (!this.driverId) return;

    this.loading = this.assignedPickups.length === 0;
    this.refreshing = true;

    this.apiService.getPickups({ driver_id: this.driverId }).subscribe({
      next: (data) => {
        this.assignedPickups = data;
        this.geocleanTasks = data.filter((p: any) => p.type === 'geoclean');
        this.calculateStats(data);
        this.loading = false;
        this.refreshing = false;
        this.lastUpdated = new Date().toLocaleTimeString();
      },
      error: (err) => {
        this.loading = false;
        this.refreshing = false;
        this.errorMsg = 'Failed to load assigned jobs.';
        console.error('Error fetching driver pickups:', err);
      },
    });
  }

  refreshNow(): void {
    this.loadAssignedTasks();
  }

  calculateStats(pickups: any[]): void {
    this.stats.assigned = pickups.filter(
      (p) => p.status === 'Assigned'
    ).length;
    this.stats.completed = pickups.filter(
      (p) => p.status === 'Completed'
    ).length;
    this.stats.geoclean = pickups.filter((p) => p.type === 'geoclean').length;
  }

  completeJob(pickupId: number): void {
    this.apiService.updatePickupStatus(pickupId, 'Completed').subscribe({
      next: () => {
        this.successMsg = '🎉 Job marked as completed successfully!';
        setTimeout(() => (this.successMsg = null), 3000);
        this.loadAssignedTasks();
      },
      error: (err) => {
        this.errorMsg = err.error?.error || 'Failed to update job status.';
        setTimeout(() => (this.errorMsg = null), 4000);
        console.error('Error completing job:', err);
      },
    });
  }

  /**
   * Extracts urgency level from the waste_type string format:
   * "Plastic Waste | Urgency: High | Notes: ..."
   */
  getUrgency(wasteType: string): string | null {
    if (!wasteType) return null;
    const match = wasteType.match(/Urgency:\s*(\w+)/);
    return match ? match[1] : null;
  }

  getUrgencyIcon(wasteType: string): string {
    const urgency = this.getUrgency(wasteType);
    const icons: Record<string, string> = {
      Low: '🟢',
      Medium: '🟡',
      High: '🟠',
      Critical: '🔴',
    };
    return urgency ? icons[urgency] || '⚪' : '⚪';
  }

  /**
   * Extracts only the waste category (before " | ")
   */
  getWasteCategory(wasteType: string): string {
    if (!wasteType) return 'Unknown';
    return wasteType.split(' | ')[0];
  }

  /**
   * Generates a Google Maps URL from a geotag string like "Lat: 12.345, Long: 67.890"
   */
  getMapsLink(geotag: string): string {
    if (!geotag) return '#';
    const match = geotag.match(/Lat:\s*([\d.-]+),\s*Long:\s*([\d.-]+)/i);
    if (match) {
      return `https://www.google.com/maps?q=${match[1]},${match[2]}`;
    }
    return `https://maps.google.com/?q=${encodeURIComponent(geotag)}`;
  }

  logout(): void {
    if (this.pollInterval) clearInterval(this.pollInterval);
    localStorage.removeItem('user');
    this.router.navigate(['/home']);
  }

  ngOnDestroy(): void {
    if (this.pollInterval) clearInterval(this.pollInterval);
  }
}
