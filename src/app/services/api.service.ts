import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  // User endpoints
  getUsers(): Observable<any> {
    return this.http.get(`${this.apiUrl}/users`);
  }

  registerUser(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/users/register`, userData);
  }

  getUser(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/${userId}`);
  }

  updateUser(userId: number, userData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${userId}`, userData);
  }

  deleteUser(userId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${userId}`);
  }

  // Authentication endpoints
  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/users/login`, credentials);
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/users/logout`, {});
  }

  // Product endpoints
  getProducts(): Observable<any> {
    return this.http.get(`${this.apiUrl}/products`);
  }

  createProduct(productData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/products`, productData);
  }

  // Report endpoints
  getReports(): Observable<any> {
    return this.http.get(`${this.apiUrl}/reports`);
  }

  createReport(reportData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/reports`, reportData);
  }

  updateReport(reportId: number, reportData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/reports/${reportId}`, reportData);
  }

  forwardToMunicipality(reportId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/reports/${reportId}/forward-to-municipality`, {});
  }

  // Pickup endpoints
  getPickups(filters?: any): Observable<any> {
    let params: any = {};
    if (filters) {
      if (filters.user_id) params['user_id'] = filters.user_id;
      if (filters.driver_id) params['driver_id'] = filters.driver_id;
    }
    return this.http.get(`${this.apiUrl}/pickups`, { params });
  }

  createPickup(pickupData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/pickups`, pickupData);
  }

  assignDriver(pickupId: number, driverId: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/pickups/${pickupId}/assign`, { driver_id: driverId });
  }

  updatePickupStatus(pickupId: number, status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/pickups/${pickupId}/status`, { status });
  }

  getPickupStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/pickups/stats`);
  }
}
