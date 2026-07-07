import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-e-waste',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './e-waste.html',
  styleUrl: './e-waste.css',
})
export class EWaste implements OnInit {
  pickupDate = '';
  timeSlot = 'Morning (8 AM - 12 PM)';
  wasteType = '';
  address = '';
  loading = false;
  errorMsg: string | null = null;
  successMsg: string | null = null;
  userId: number | null = null;

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.userId = user.id;
      } catch (e) {
        console.error('Error parsing user:', e);
      }
    }
  }

  bookPickup(event: Event): void {
    event.preventDefault();
    if (!this.pickupDate || !this.wasteType || !this.address) {
      this.errorMsg = 'Please fill in all the required fields.';
      return;
    }

    this.loading = true;
    this.errorMsg = null;
    this.successMsg = null;

    const pickupData = {
      user_id: this.userId,
      type: 'ewaste',
      waste_type: this.wasteType,
      date: this.pickupDate,
      time_slot: this.timeSlot,
      address: this.address,
      payment_method: 'Cash on Pickup', // standard for rewards collection
      amount: 0.0
    };

    this.apiService.createPickup(pickupData).subscribe({
      next: (response) => {
        this.loading = false;
        this.successMsg = 'E-Waste pickup scheduled successfully!';
        setTimeout(() => {
          this.router.navigate(['/success'], { queryParams: { type: 'ewaste' } });
        }, 1000);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.error || 'Failed to schedule pickup. Please try again.';
        console.error('E-Waste pickup booking error:', err);
      }
    });
  }
}
