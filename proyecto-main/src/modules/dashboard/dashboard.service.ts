import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Producto } from '../producto/entities/producto.entity';
import { Categoria } from '../categoria/entities/categoria.entity';
import { Pedido } from '../pedido/entities/pedido.entity';
import { Cliente } from '../cliente/entities/cliente.entity';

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

const ESTADOS = ['Pendiente', 'En proceso', 'Completado', 'Cancelado'];

@Injectable()
export class DashboardService {
  private readonly productos: Repository<Producto>;
  private readonly categorias: Repository<Categoria>;
  private readonly pedidos: Repository<Pedido>;
  private readonly clientes: Repository<Cliente>;

  constructor(@InjectDataSource() dataSource: DataSource) {
    this.productos = dataSource.getRepository(Producto);
    this.categorias = dataSource.getRepository(Categoria);
    this.pedidos = dataSource.getRepository(Pedido);
    this.clientes = dataSource.getRepository(Cliente);
  }

  private totalPedido(pedido: Pedido): number {
    return (pedido.pedidoProducto || []).reduce(
      (suma, detalle) =>
        suma +
        Number(detalle.cantidad || 0) * Number(detalle.producto?.precio || 0),
      0,
    );
  }

  private mapPedido(pedido: Pedido): PedidoReciente {
    const codigo = Number(pedido.estado);
    return {
      id: pedido.id,
      cliente: pedido.cliente?.nombre_completo || 'Cliente',
      fecha: pedido.fecha,
      total: Number(this.totalPedido(pedido).toFixed(2)),
      estado: ESTADOS[codigo] || 'Registrado',
      estadoCodigo: codigo,
    };
  }

  async resumen(): Promise<ResumenDashboard> {
    const [totalProductos, totalCategorias, totalClientes, pedidos] =
      await Promise.all([
        this.productos.count(),
        this.categorias.count(),
        this.clientes.count(),
        this.pedidos.find({
          relations: { cliente: true, pedidoProducto: { producto: true } },
          order: { id: 'DESC' },
        }),
      ]);

    const ahora = new Date();
    const prefijoMes = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}`;
    const pedidosDelMes = pedidos.filter((pedido) =>
      String(pedido.fecha || '').startsWith(prefijoMes),
    );

    const meses: string[] = [];
    const pedidosPorMes: number[] = [];
    const ventasPorMes: number[] = [];
    for (let i = 5; i >= 0; i--) {
      const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
      const clave = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
      const delMes = pedidos.filter((pedido) =>
        String(pedido.fecha || '').startsWith(clave),
      );
      meses.push(fecha.toLocaleString('es-ES', { month: 'short' }));
      pedidosPorMes.push(delMes.length);
      ventasPorMes.push(
        Number(
          delMes
            .reduce((suma, pedido) => suma + this.totalPedido(pedido), 0)
            .toFixed(2),
        ),
      );
    }

    return {
      totalProductos,
      totalCategorias,
      pedidosMes: pedidosDelMes.length,
      totalClientes,
      ventasMes: Number(
        pedidosDelMes
          .reduce((suma, pedido) => suma + this.totalPedido(pedido), 0)
          .toFixed(2),
      ),
      ultimosPedidos: pedidos
        .slice(0, 5)
        .map((pedido) => this.mapPedido(pedido)),
      meses,
      pedidosPorMes,
      ventasPorMes,
    };
  }
}
