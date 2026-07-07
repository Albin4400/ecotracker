import { Component, signal } from '@angular/core';
import {
  RouterOutlet,
  Router,
  NavigationEnd
} from '@angular/router';

import { Navbar } from './componet/navbar/navbar';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  protected readonly title = signal('Eco-Tracker');

  showNavbar = true;

  constructor(private router: Router) {

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects || event.url;
        this.showNavbar =
          url !== '/getstarted' &&
          url !== '/signup' &&
          !url.startsWith('/admin') &&
          !url.startsWith('/driver');
      }
    });

  }

}