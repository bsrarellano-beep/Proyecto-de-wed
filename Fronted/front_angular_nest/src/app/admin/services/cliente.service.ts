import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private baseUrl = environment.urlServidor;
  private http = inject(HttpClient);

  buscar(q: string) {
    return this.http.get<any[]>(`${this.baseUrl}/cliente/buscar`, { params: { q } });
  }

  guardar(registro: any) {
    return this.http.post<any>(`${this.baseUrl}/cliente`, registro);
  }

  listar() {
    return this.http.get<any[]>(`${this.baseUrl}/cliente`);
  }
}
