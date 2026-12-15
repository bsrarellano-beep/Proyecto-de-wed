import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private baseUrl = environment.urlServidor;
  private http = inject(HttpClient);
  getResumen() { return this.http.get<any>(`${this.baseUrl}/dashboard/resumen`); }
}
