import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl = "http://127.0.0.1:3000";
  private http = inject(HttpClient);

  constructor() { }

  loginConNest(credenciales: any) {
    return this.http.post<any>(`${this.baseUrl}/auth/login`, credenciales).pipe(
      tap((res: any) => {
        const token = res?.token || res?.access_token;
        if (token) localStorage.setItem('tienda_token', token);
      })
    );
  }

  registro(datos: any) {
    return this.http.post<any>(`${this.baseUrl}/auth/register`, datos);
  }

  registroConNest(datos: any) {
    return this.registro(datos);
  }

  forgotPassword(email: string) {
    return this.http.post<any>(`${this.baseUrl}/auth/forgot-password`, { email });
  }

  resetPassword(token: string, newPassword: string, confirmPassword?: string) {
    return this.http.post<any>(`${this.baseUrl}/auth/reset-password`, {
      token,
      newPassword,
      confirmPassword: confirmPassword ?? newPassword
    });
  }
}