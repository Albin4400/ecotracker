import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Carousel } from "../../componet/carousel/carousel";
import { RouterLink } from "@angular/router";
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [Carousel, RouterLink, CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  products: any[] = [];
  loading = true;
  error: string | null = null;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.apiService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.loading = false;
        console.log('Products loaded:', data);
      },
      error: (err) => {
        this.error = 'Failed to load products: ' + err.message;
        this.loading = false;
        console.error('Error loading products:', err);
      }
    });
  }
}