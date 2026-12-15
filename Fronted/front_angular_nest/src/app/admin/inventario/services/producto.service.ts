import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {
  private baseUrl = environment.urlServidor;
  private http = inject(HttpClient);

  funListar(page = 1, limit = 10, q = '') {
    return this.http.get<any>(`${this.baseUrl}/producto/back?page=${page}&limit=${limit}&q=${encodeURIComponent(q)}`);
  }

  funGuardar(registro: any) {
    return this.http.post(`${this.baseUrl}/producto`, registro);
  }

  funModificar(id: number, registro: any) {
    return this.http.patch(`${this.baseUrl}/producto/${id}`, registro);
  }

  funEliminar(id: number) {
    return this.http.delete(`${this.baseUrl}/producto/${id}`);
  }

  actualizarImagen(formdata: FormData, id: number) {
    return this.http.post(`${this.baseUrl}/producto/${id}/actualizar-img`, formdata);
  }
}
