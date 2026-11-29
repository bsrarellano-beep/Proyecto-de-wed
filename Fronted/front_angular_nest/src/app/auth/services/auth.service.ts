import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TokenService } from './token.service';

export interface UsuarioSesion {
  id: number;
  name: string;
  email: string;
}

export interface RespuestaSesion {
  user: UsuarioSesion;
  token: string;
  expiresIn: string;
}

export interface RespuestaMensaje {
  ok: boolean;
  mensaje: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = environment.urlServidor;
  private readonly http = inject(HttpClient);
  private readonly tokenService = inject(TokenService);

  login(credenciales: { identificador: string; password: string; rememberMe: boolean }): Observable<RespuestaSesion> {
    return this.http
      .post<RespuestaSesion>(`${this.baseUrl}/auth/login`, credenciales)
      .pipe(tap((respuesta) => this.tokenService.guardar(respuesta.token, credenciales.rememberMe)));
  }

  registro(datos: { name: string; email: string; password: string; confirmPassword: string }): Observable<RespuestaSesion> {
    return this.http
      .post<RespuestaSesion>(`${this.baseUrl}/auth/register`, datos)
      .pipe(tap((respuesta) => this.tokenService.guardar(respuesta.token, false)));
  }

  recuperar(identificador: string): Observable<RespuestaMensaje> {
    return this.http.post<RespuestaMensaje>(`${this.baseUrl}/auth/forgot-password`, { identificador });
  }

  restablecer(datos: { token: string; password: string; confirmPassword: string }): Observable<RespuestaMensaje> {
    return this.http.post<RespuestaMensaje>(`${this.baseUrl}/auth/reset-password`, datos);
  }

  cambiarClaveDesdeLogin(datos: {
    identificador: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Observable<RespuestaMensaje> {
    return this.http.post<RespuestaMensaje>(`${this.baseUrl}/auth/change-password-public`, datos);
  }

  registrar(datos: { name: string; email: string; password: string; confirmPassword: string }): Observable<RespuestaMensaje> {
    return this.http.post<RespuestaMensaje>(`${this.baseUrl}/auth/register`, datos);
  }

  obtenerToken(): string | null {
    return this.tokenService.obtener();
  }

  estaAutenticado(): boolean {
    return this.tokenService.tiene();
  }

  cerrarSesion(): void {
    this.tokenService.limpiar();
  }
}
