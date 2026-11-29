import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PedidoReciente {
  id: number;
  cliente: string;
  fecha: string;
  total: number;
  estado: string;
  estadoCodigo: number;
}

export interface ResumenDashboard {
  totalProductos: number;
  totalCategorias: number;
  pedidosMes: number;
  totalClientes: number;
  ventasMes: number;
  ultimosPedidos: PedidoReciente[];
  meses: string[];
  pedidosPorMes: number[];
  ventasPorMes: number[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly baseUrl = environment.urlServidor;
  private readonly http = inject(HttpClient);

  resumen(): Observable<ResumenDashboard> {
    return this.http.get<ResumenDashboard>(`${this.baseUrl}/dashboard/resumen`);
  }
}
