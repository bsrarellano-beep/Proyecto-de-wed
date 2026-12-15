import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PedidoService {
  private baseUrl = environment.urlServidor;
  private http = inject(HttpClient);

  funListar() {
    return this.http.get<any[]>(`${this.baseUrl}/pedido`);
  }

  funGuardar(registro: any) {
    return this.http.post<any>(`${this.baseUrl}/pedido`, registro);
  }
}
