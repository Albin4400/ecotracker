import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './report.html',
  styleUrl: './report.css',
})
export class Report implements OnInit {
  name = '';
  location = '';
  description = '';
  geotag = '';
  loading = false;
  successMsg: string | null = null;
  errorMsg: string | null = null;
  userId: number | null = null;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    // Check if user is logged in
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.userId = user.id;
        this.name = user.username || '';
      } catch (e) {
        console.error('Error parsing user from localStorage:', e);
      }
    }
  }

  captureGeoTag(): void {
    if (navigator.geolocation) {
      this.geotag = 'Locating...';
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.geotag = `Lat: ${position.coords.latitude.toFixed(6)}, Long: ${position.coords.longitude.toFixed(6)}`;
          this.successMsg = 'Geolocation captured successfully!';
          setTimeout(() => this.successMsg = null, 3000);
        },
        (error) => {
          console.error('Error getting location:', error);
          this.geotag = '';
          this.errorMsg = 'Could not retrieve location. Please type manually or check permissions.';
          setTimeout(() => this.errorMsg = null, 4000);
        }
      );
    } else {
      this.errorMsg = 'Geolocation is not supported by this browser.';
      setTimeout(() => this.errorMsg = null, 4000);
    }
  }

  submitReport(event: Event): void {
    event.preventDefault();
    if (!this.location || !this.description) {
      this.errorMsg = 'Please fill in the Location and Description fields.';
      return;
    }

    this.loading = true;
    this.successMsg = null;
    this.errorMsg = null;

    const reportContent = `Reporter Name: ${this.name || 'Anonymous'}\nLocation Address: ${this.location}\nGeoTag Coordinates: ${this.geotag || 'Not provided'}\nDescription: ${this.description}`;

    const reportData = {
      user_id: this.userId,
      report_type: 'Illegal Waste Dumping',
      content: reportContent
    };

    this.apiService.createReport(reportData).subscribe({
      next: (response) => {
        this.loading = false;
        this.successMsg = 'Report submitted successfully! Thank you for helping keep the city clean.';
        // Reset form fields
        this.location = '';
        this.description = '';
        this.geotag = '';
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.error || 'Failed to submit report. Please try again.';
        console.error('Report submission error:', err);
      }
    });
  }
}
