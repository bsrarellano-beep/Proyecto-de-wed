import { Component, OnInit, inject } from '@angular/core';
import Swal from 'sweetalert2';
import { ProductoService } from '../../../inventario/services/producto.service';
import { ClienteService } from '../../../services/cliente.service';
import { PedidoService } from '../../../services/pedido.service';

@Component({
  selector: 'app-nuevo-pedido',
  templateUrl: './nuevo-pedido.component.html',
  styleUrl: './nuevo-pedido.component.scss'
})
export class NuevoPedidoComponent implements OnInit {
  private productoService = inject(ProductoService);
  private clienteService = inject(ClienteService);
  private pedidoService = inject(PedidoService);

  products: any[] = [];
  carrito: any[] = [];
  loading = false;
  filtro = '';

  buscar_cliente = '';
  cliente_seleccionado: any = null;
  visible_nuevoCliente = false;
  cliente_nuevo: any = { nombre_completo: '', dni: '', telefono: '' };

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos() {
    this.loading = true;
    this.productoService.funListar(1,100,'').subscribe({ next: (res: any) => { this.products = res?.data || res || []; this.loading = false; },
      error: () => { this.loading = false; this.alerta('Error', 'No se pudieron cargar productos.', 'error'); }
    });
  }

  addcarrito(product: any) {
    const item = { producto_id: product.id, nombre: product.nombre, precio: Number(product.precio), cantidad: 1, stock: product.stock };
    let existe = false;
    for (const element of this.carrito) {
      if (element.producto_id == item.producto_id) {
        this.aumentarCantidad(element);
        existe = true;
        break;
      }
    }
    if (!existe) {
      this.carrito.push(item);
    }
  }

  aumentarCantidad(prod: any) {
    if (prod.cantidad < prod.stock) {
      prod.cantidad++;
    }
  }

  reducirCantidad(prod: any) {
    if (prod.cantidad > 1) {
      prod.cantidad--;
    }
  }

  quitarCarrito(prod: any) {
    this.carrito = this.carrito.filter(p => p.producto_id !== prod.producto_id);
  }

  get totalCarrito(): number {
    return this.carrito.reduce((s, p) => s + (p.precio * p.cantidad), 0);
  }

  buscarCliente() {
    const q = (this.buscar_cliente || '').trim();
    if (!q) return;
    this.clienteService.buscar(q).subscribe({
      next: (res: any[]) => {
        if (res && res.length > 0) {
          this.cliente_seleccionado = res[0];
          if (res.length > 1) {
            this.alerta('Info', `Se encontraron ${res.length} clientes, se seleccionÃ³ el primero.`, 'info');
          }
        } else {
          this.cliente_seleccionado = null;
          this.alerta('Sin resultados', 'No se encontrÃ³ cliente. Puedes registrarlo.', 'info');
        }
      },
      error: (err) => this.alerta('Error', this.msg(err, 'Error al buscar cliente.'), 'error')
    });
  }

  abrirNuevoCliente() {
    this.cliente_nuevo = { nombre_completo: this.buscar_cliente || '', dni: '', telefono: '' };
    this.visible_nuevoCliente = true;
  }

  guardarCliente() {
    if (!this.cliente_nuevo.nombre_completo || !this.cliente_nuevo.dni) {
      this.alerta('Error', 'Nombre completo y DNI son obligatorios.', 'error');
      return;
    }
    this.clienteService.guardar(this.cliente_nuevo).subscribe({
      next: (res: any) => {
        this.cliente_seleccionado = res;
        this.visible_nuevoCliente = false;
        this.alerta('Guardado', 'Cliente registrado.', 'success');
      },
      error: (err) => this.alerta('Error', this.msg(err, 'No se pudo registrar el cliente.'), 'error')
    });
  }

  generarPedido() {
    if (!this.cliente_seleccionado?.id) {
      this.alerta('Error', 'Selecciona o registra un cliente.', 'error');
      return;
    }
    if (this.carrito.length === 0) {
      this.alerta('Error', 'Agrega productos al carrito.', 'error');
      return;
    }
    const payload = {
      clienteId: this.cliente_seleccionado.id,
      fecha: new Date().toISOString().slice(0, 10),
      estado: 0,
      observaciones: '',
      productos: this.carrito.map(p => ({ productoId: p.producto_id, cantidad: p.cantidad }))
    };
    this.pedidoService.funGuardar(payload).subscribe({
      next: () => {
        this.alerta('Pedido creado', 'El pedido se registrÃ³ correctamente.', 'success');
        this.carrito = [];
        this.cliente_seleccionado = null;
        this.buscar_cliente = '';
      },
      error: (err) => this.alerta('Error', this.msg(err, 'No se pudo registrar el pedido.'), 'error')
    });
  }

  private msg(err: any, fallback: string): string {
    const m = err?.error?.message;
    if (Array.isArray(m)) return m.join(', ');
    if (typeof m === 'string') return m;
    return fallback;
  }

  private alerta(title: string, text: string, icon: 'success' | 'error' | 'info' | 'question') {
    Swal.fire({ title, text, icon });
  }
}


