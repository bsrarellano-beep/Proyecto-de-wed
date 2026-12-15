export class CreatePedidoDto {
  clienteId: number;
  fecha?: string;
  estado?: number;
  observaciones?: string;
  productos: { productoId: number; cantidad: number }[];
}
