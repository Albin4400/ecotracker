import { Component, OnInit, HostListener, ElementRef } from '@angular/core';
import { RouterLink, Router, NavigationEnd } from "@angular/router";
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  isLoggedIn = false;
  username = '';
  email = '';
  avatarInitials = '';
  showDropdown = false;

  constructor(private router: Router, private elRef: ElementRef) {}

  ngOnInit() {
    this.checkLoginStatus();
    
    // Subscribe to router navigation events to update login status
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.checkLoginStatus();
        this.showDropdown = false; // close dropdown on navigation
      }
    });
  }

  checkLoginStatus() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.isLoggedIn = true;
        this.username = user.username || '';
        this.email = user.email || '';
        this.avatarInitials = this.getInitials(this.username);
      } catch (e) {
        console.error('Error parsing user data:', e);
        this.isLoggedIn = false;
      }
    } else {
      this.isLoggedIn = false;
      this.username = '';
      this.email = '';
      this.avatarInitials = '';
    }
  }

  getInitials(name: string): string {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, Math.min(name.length, 2)).toUpperCase();
  }

  toggleDropdown(event: Event) {
    event.stopPropagation();
    this.showDropdown = !this.showDropdown;
  }

  logout() {
    localStorage.removeItem('user');
    this.isLoggedIn = false;
    this.showDropdown = false;
    this.router.navigate(['/home']);
  }

  // Close dropdown when clicking anywhere else on the document
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.elRef.nativeElement.contains(event.target)) {
      this.showDropdown = false;
    }
  }
}
