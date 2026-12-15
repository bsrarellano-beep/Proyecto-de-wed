import { Component, OnInit, inject } from '@angular/core';
import Swal from 'sweetalert2';
import { ProductoService } from '../../services/producto.service';
import { CategoriaService } from '../../services/categoria.service';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.component.html',
  styleUrl: './producto.component.scss'
})
export class ProductoComponent implements OnInit {
  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);

  products: any[] = [];
  categorias: any[] = [];
  product: any = {};
  productDialog = false;
  submitted = false;
  loading = false;
  buscador = '';

  totalRecords = 0;
  rows = 10;
  currentPage = 1;

  visible = false;
  producto_id: number = 0;

  ngOnInit(): void {
    this.cargarCategorias();
  }

  listar(page = 1, limit = this.rows) {
    this.loading = true;
    this.currentPage = page;
    this.rows = limit;
    this.productoService.funListar(page, limit, this.buscador || '').subscribe({
      next: (res: any) => {
        this.products = res?.data || [];
        this.totalRecords = res?.total || 0;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.alerta('Error', this.mensajeError(err, 'No se pudieron cargar los productos.'), 'error');
      }
    });
  }

  loadProductos(event: any) {
    const page = (event.first / event.rows) + 1;
    this.listar(page, event.rows);
  }

  buscar(event: any) {
    if (event.key === 'Enter' || this.buscador === '') {
      this.listar(1, this.rows);
    }
  }

  cargarProductos() {
    this.listar(this.currentPage, this.rows);
  }

  cargarCategorias() {
    this.categoriaService.funListar().subscribe({
      next: (res: any) => this.categorias = res || [],
      error: () => {}
    });
  }

  openNew() {
    this.product = { nombre: '', precio: null, stock: null, categoriaId: null, descripcion: '', estado: true };
    this.submitted = false;
    this.productDialog = true;
  }

  editProduct(prod: any) {
    this.product = {
      ...prod,
      categoriaId: prod.categoria?.id ?? prod.categoriaId ?? null,
      precio: prod.precio !== null && prod.precio !== undefined ? Number(prod.precio) : null
    };
    this.submitted = false;
    this.productDialog = true;
  }

  hideDialog() {
    this.productDialog = false;
    this.submitted = false;
  }

  saveProduct() {
    this.submitted = true;
    if (!this.product.nombre || this.product.precio === null || this.product.precio === undefined || this.product.stock === null || this.product.stock === undefined || !this.product.categoriaId) {
      return;
    }

    const payload = {
      nombre: String(this.product.nombre).trim(),
      precio: Number(this.product.precio),
      stock: Number(this.product.stock),
      categoriaId: Number(this.product.categoriaId),
      descripcion: this.product.descripcion || '',
      estado: this.product.estado ?? true
    };

    this.loading = true;
    const req = this.product.id
      ? this.productoService.funModificar(this.product.id, payload)
      : this.productoService.funGuardar(payload);

    req.subscribe({
      next: () => {
        this.loading = false;
        this.productDialog = false;
        this.product = {};
        this.listar(this.currentPage, this.rows);
        this.alerta('Guardado', 'Producto guardado correctamente.', 'success');
      },
      error: (err) => {
        this.loading = false;
        this.alerta('Error', this.mensajeError(err, 'No se pudo guardar el producto.'), 'error');
      }
    });
  }

  deleteProduct(prod: any) {
    Swal.fire({
      title: '¿Eliminar producto?',
      text: `Se eliminará "${prod.nombre}".`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.productoService.funEliminar(prod.id).subscribe({
        next: () => { this.listar(this.currentPage, this.rows); this.alerta('Eliminado', 'Producto eliminado.', 'success'); },
        error: (err) => this.alerta('Error', this.mensajeError(err, 'No se pudo eliminar el producto.'), 'error')
      });
    });
  }

  openDialogImagen(id: number) {
    this.producto_id = id;
    this.visible = true;
  }

  subirImagen(event: any) {
    const file = event.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('imagen', file);
    this.productoService.actualizarImagen(formData, this.producto_id).subscribe({
      next: () => {
        this.visible = false;
        this.listar(this.currentPage, this.rows);
        this.alerta('Imagen actualizada', 'La imagen se subió correctamente.', 'success');
      },
      error: (err) => this.alerta('Error', this.mensajeError(err, 'No se pudo subir la imagen.'), 'error')
    });
  }

  getImagenUrl(image: string): string {
    if (!image) return '';
    if (image.startsWith('http') || image.startsWith('data:')) return image;
    return `${environment.urlServidor}${image}`;
  }

  private mensajeError(err: any, fallback: string): string {
    const m = err?.error?.message;
    if (Array.isArray(m)) return m.join(', ');
    if (typeof m === 'string') return m;
    return fallback;
  }

  private alerta(title: string, text: string, icon: 'success' | 'error' | 'info' | 'question') {
    Swal.fire({ title, text, icon });
  }
}
