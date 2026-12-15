import { Component, OnInit, inject } from '@angular/core';
import { PedidoService } from '../../../services/pedido.service';

@Component({
  selector: 'app-lista-pedido',
  templateUrl: './lista-pedido.component.html',
  styleUrl: './lista-pedido.component.scss'
})
export class ListaPedidoComponent implements OnInit {
  private pedidoService = inject(PedidoService);

  pedidos: any[] = [];
  loading = false;
  visible = false;
  pedidoSeleccionado: any = null;

  ngOnInit(): void {
    this.cargarPedidos();
  }

  cargarPedidos() {
    this.loading = true;
    this.pedidoService.funListar().subscribe({
      next: (res: any) => {
        this.pedidos = Array.isArray(res) ? res : (res?.data || []);
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  verProductos(pedido: any) {
    this.pedidoSeleccionado = pedido;
    this.visible = true;
  }

  totalPedido(pedido: any): number {
    return (pedido?.pedidoProducto || []).reduce((s: number, pp: any) => s + (Number(pp.producto?.precio || 0) * Number(pp.cantidad || 0)), 0);
  }
}
