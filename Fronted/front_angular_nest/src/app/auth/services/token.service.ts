import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly clave = 'tienda_token';

  guardar(token: string, recordar: boolean): void {
    this.limpiar();
    if (recordar) {
      localStorage.setItem(this.clave, token);
    } else {
      sessionStorage.setItem(this.clave, token);
    }
  }

  obtener(): string | null {
    return localStorage.getItem(this.clave) || sessionStorage.getItem(this.clave);
  }

  tiene(): boolean {
    return Boolean(this.obtener());
  }

  limpiar(): void {
    localStorage.removeItem(this.clave);
    sessionStorage.removeItem(this.clave);
  }
}
