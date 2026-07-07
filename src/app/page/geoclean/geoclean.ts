import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-geoclean',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './geoclean.html',
  styleUrl: './geoclean.css',
})
export class Geoclean implements OnInit {
  name = '';
  category = 'Plastic Waste';
  urgency = 'Medium';
  location = '';
  notes = '';
  geotag = '';
  loading = false;
  captureLoading = false;
  submitted = false;
  errorMsg: string | null = null;
  successMsg: string | null = null;
  userId: number | null = null;

  // Image upload
  imagePreview: string | null = null;
  imageFile: File | null = null;

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.userId = user.id;
        this.name = user.username || '';
      } catch (e) {
        console.error('Error parsing user:', e);
      }
    }
  }

  captureLocation(): void {
    if (navigator.geolocation) {
      this.captureLoading = true;
      this.geotag = '';
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.captureLoading = false;
          this.geotag = `Lat: ${position.coords.latitude.toFixed(6)}, Long: ${position.coords.longitude.toFixed(6)}`;
          this.successMsg = '📡 GPS location captured successfully!';
          if (!this.location) {
            this.location = `Near coordinates: ${this.geotag}`;
          }
          setTimeout(() => (this.successMsg = null), 3000);
        },
        (error) => {
          this.captureLoading = false;
          this.geotag = '';
          this.errorMsg = 'Could not capture GPS location. Please type the location manually.';
          setTimeout(() => (this.errorMsg = null), 4000);
        }
      );
    } else {
      this.errorMsg = 'Geolocation is not supported by this browser.';
      setTimeout(() => (this.errorMsg = null), 4000);
    }
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      if (file.size > 5 * 1024 * 1024) {
        this.errorMsg = 'Image too large. Please upload an image under 5MB.';
        setTimeout(() => (this.errorMsg = null), 4000);
        return;
      }
      this.imageFile = file;
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(event: Event): void {
    event.stopPropagation();
    this.imagePreview = null;
    this.imageFile = null;
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    if (!this.location) {
      this.errorMsg = 'Please enter or capture the location of the waste.';
      return;
    }

    this.loading = true;
    this.errorMsg = null;
    this.successMsg = null;

    const wasteDetails = `${this.category} | Urgency: ${this.urgency}${this.notes ? ' | Notes: ' + this.notes : ''}`;

    const pickupData = {
      user_id: this.userId,
      type: 'geoclean',
      waste_type: wasteDetails,
      address: this.location,
      geotag: this.geotag || null,
      urgency: this.urgency,
      payment_method: 'N/A',
      amount: 0.0,
    };

    this.apiService.createPickup(pickupData).subscribe({
      next: (response) => {
        this.loading = false;
        this.successMsg = 'GeoClean cleanup request created successfully!';
        this.submitted = true;
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg =
          err.error?.error || 'Failed to submit request. Please try again.';
        console.error('GeoClean submit error:', err);
      },
    });
  }

  resetForm(): void {
    this.submitted = false;
    this.successMsg = null;
    this.errorMsg = null;
    this.location = '';
    this.notes = '';
    this.geotag = '';
    this.urgency = 'Medium';
    this.category = 'Plastic Waste';
    this.imagePreview = null;
    this.imageFile = null;
  }
}
