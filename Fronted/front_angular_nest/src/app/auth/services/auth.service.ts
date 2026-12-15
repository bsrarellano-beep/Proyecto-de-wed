import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';

const TOKEN_KEY = 'access_token';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl = environment.urlServidor;
  private http = inject(HttpClient);

  constructor() { }

  loginConNest(credenciales: any) {
    return this.http.post<any>(`${this.baseUrl}/auth/login`, credenciales).pipe(
      tap((res: any) => this.guardarToken(res))
    );
  }

  registro(datos: any) {
    return this.http.post<any>(`${this.baseUrl}/auth/register`, datos).pipe(
      tap((res: any) => this.guardarToken(res))
    );
  }

  registroConNest(datos: any) {
    return this.registro(datos);
  }

  getToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY) || localStorage.getItem('acces_token');
  }

  logout() {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('acces_token');
    }
  }

  private guardarToken(res: any) {
    const token = res?.access_token || res?.token;
    if (token && typeof localStorage !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, token);
    }
  }
}