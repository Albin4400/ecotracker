import { Component, OnInit } from '@angular/core';
import { RouterLink, ActivatedRoute } from "@angular/router";
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-success',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './success.html',
  styleUrl: './success.css',
})
export class Success implements OnInit {
  type = 'plastic';
  title = 'Pickup Confirmed!';
  message = 'Your plastic waste pickup has been successfully scheduled.';
  paymentLabel = 'Payment';
  paymentValue = '₹49 Paid';
  pickupLabel = 'Pickup';
  pickupValue = 'Doorstep Collection';
  statusValue = 'Confirmed';

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const t = params['type'];
      if (t === 'ewaste') {
        this.type = 'ewaste';
        this.title = 'E-Waste Scheduled!';
        this.message = 'Your e-waste pickup request has been successfully scheduled.';
        this.paymentLabel = 'Reward';
        this.paymentValue = 'Wallet Credits';
        this.pickupLabel = 'Type';
        this.pickupValue = 'Electronic Waste';
        this.statusValue = 'Pending Assignment';
      } else if (t === 'geoclean') {
        this.type = 'geoclean';
        this.title = 'Cleanup Requested!';
        this.message = 'Your GeoClean cleanup request has been registered.';
        this.paymentLabel = 'Cost';
        this.paymentValue = 'Free (Community)';
        this.pickupLabel = 'Task';
        this.pickupValue = 'Civic Cleanup';
        this.statusValue = 'Pending';
      } else {
        this.type = 'plastic';
        this.title = 'Pickup Confirmed!';
        this.message = 'Your plastic waste pickup has been successfully scheduled.';
        this.paymentLabel = 'Payment';
        this.paymentValue = '₹49 Paid';
        this.pickupLabel = 'Pickup';
        this.pickupValue = 'Doorstep Collection';
        this.statusValue = 'Confirmed';
      }
    });
  }
}
