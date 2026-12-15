import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserService {
  private baseUrl = environment.urlServidor;
  private http = inject(HttpClient);
  funListar() { return this.http.get<any[]>(`${this.baseUrl}/users`); }
}
