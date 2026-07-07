import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-plastic',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './plastic.html',
  styleUrl: './plastic.css',
})
export class Plastic implements OnInit {
  pickupDate = '';
  timeSlot = 'Morning (8 AM - 12 PM)';
  address = '';
  paymentMethod = 'Google Pay';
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
    if (!this.pickupDate || !this.address) {
      this.errorMsg = 'Please select a date and enter your address.';
      return;
    }

    this.loading = true;
    this.errorMsg = null;
    this.successMsg = null;

    const pickupData = {
      user_id: this.userId,
      type: 'plastic',
      waste_type: 'Plastic Waste',
      date: this.pickupDate,
      time_slot: this.timeSlot,
      address: this.address,
      payment_method: this.paymentMethod,
      amount: 49.00
    };

    this.apiService.createPickup(pickupData).subscribe({
      next: (response) => {
        this.loading = false;
        this.successMsg = 'Pickup booked successfully!';
        setTimeout(() => {
          this.router.navigate(['/success'], { queryParams: { type: 'plastic' } });
        }, 1000);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.error || 'Failed to book pickup. Please try again.';
        console.error('Plastic pickup booking error:', err);
      }
    });
  }
}
