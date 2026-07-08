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
  selectedDriversForReport: { [key: number]: number } = {};
  editingNotesReportId: number | null = null;
  editingNotesValue: string = '';
  selectedReportForLegal: any = null;
  legalDocType: string = ''; // 'municipal_escalation' or 'violation_notice'
  legalDate: string = '';

  // Municipality forwarding
  forwardConfirmReport: any = null; // report pending forward confirmation
  forwardingLoading = false;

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

  updateReportStatus(reportId: number, status: string): void {
    this.loading = true;
    this.apiService.updateReport(reportId, { status }).subscribe({
      next: () => {
        this.successMsg = `Report status updated to '${status}' successfully!`;
        setTimeout(() => this.successMsg = null, 3000);
        this.loadAllData();
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = 'Failed to update report status.';
        setTimeout(() => this.errorMsg = null, 4000);
        console.error('Error updating report status:', err);
      }
    });
  }

  assignDriverToReport(reportId: number): void {
    const driverId = this.selectedDriversForReport[reportId];
    if (!driverId) {
      alert('Please select a driver first.');
      return;
    }

    this.loading = true;
    this.apiService.updateReport(reportId, { 
      assigned_driver_id: driverId,
      status: 'Investigating'
    }).subscribe({
      next: () => {
        this.successMsg = 'Driver assigned and report set to Investigating.';
        setTimeout(() => this.successMsg = null, 3000);
        this.loadAllData();
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = 'Failed to assign driver to report.';
        setTimeout(() => this.errorMsg = null, 4000);
        console.error('Error assigning driver:', err);
      }
    });
  }

  startEditingNotes(report: any): void {
    this.editingNotesReportId = report.id;
    this.editingNotesValue = report.action_notes || '';
  }

  cancelEditingNotes(): void {
    this.editingNotesReportId = null;
    this.editingNotesValue = '';
  }

  saveReportNotes(reportId: number): void {
    this.loading = true;
    this.apiService.updateReport(reportId, { action_notes: this.editingNotesValue }).subscribe({
      next: () => {
        this.successMsg = 'Action notes updated successfully.';
        this.editingNotesReportId = null;
        setTimeout(() => this.successMsg = null, 3000);
        this.loadAllData();
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = 'Failed to update action notes.';
        setTimeout(() => this.errorMsg = null, 4000);
        console.error('Error updating action notes:', err);
      }
    });
  }

  openLegalNotice(report: any, docType: string): void {
    this.selectedReportForLegal = report;
    this.legalDocType = docType;
    const now = new Date();
    this.legalDate = now.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  closeLegalNotice(): void {
    this.selectedReportForLegal = null;
    this.legalDocType = '';
  }

  printLegalNotice(): void {
    window.print();
  }

  parseReportDetails(content: string): { reporter: string; location: string; geotag: string; description: string } {
    const details = {
      reporter: 'Anonymous',
      location: 'Not provided',
      geotag: 'Not provided',
      description: ''
    };
    
    if (!content) return details;
    
    const lines = content.split('\n');
    lines.forEach(line => {
      if (line.startsWith('Reporter Name:')) {
        details.reporter = line.replace('Reporter Name:', '').trim();
      } else if (line.startsWith('Location Address:')) {
        details.location = line.replace('Location Address:', '').trim();
      } else if (line.startsWith('GeoTag Coordinates:')) {
        details.geotag = line.replace('GeoTag Coordinates:', '').trim();
      } else if (line.startsWith('Description:')) {
        details.description = line.replace('Description:', '').trim();
      }
    });
    
    if (!details.description && !content.includes('Location Address:')) {
      details.description = content;
    }
    
    return details;
  }

  openForwardConfirm(report: any): void {
    this.forwardConfirmReport = report;
  }

  closeForwardConfirm(): void {
    this.forwardConfirmReport = null;
  }

  confirmForwardToMunicipality(): void {
    if (!this.forwardConfirmReport) return;
    this.forwardingLoading = true;
    const report = this.forwardConfirmReport;
    this.forwardConfirmReport = null;

    this.apiService.forwardToMunicipality(report.id).subscribe({
      next: (res) => {
        this.forwardingLoading = false;
        this.successMsg = `✅ Report #EC-REP-${report.id} forwarded to Municipality. Reference: ${res.municipality_ref}`;
        setTimeout(() => this.successMsg = null, 6000);
        this.loadAllData();
      },
      error: (err) => {
        this.forwardingLoading = false;
        this.errorMsg = err.error?.error || 'Failed to forward report to municipality.';
        setTimeout(() => this.errorMsg = null, 4000);
      }
    });
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/home']);
  }
}
