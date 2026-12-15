import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { UpdatePedidoDto } from './dto/update-pedido.dto';
import { Pedido } from './entities/pedido.entity';
import { PedidoProducto } from './entities/pedidoproducto.entity';
import { Cliente } from '../cliente/entities/cliente.entity';
import { Producto } from '../producto/entities/producto.entity';

@Injectable()
export class PedidoService {
  constructor(
    @InjectRepository(Pedido) private readonly pedidoRepo: Repository<Pedido>,
    @InjectRepository(PedidoProducto) private readonly ppRepo: Repository<PedidoProducto>,
    @InjectRepository(Cliente) private readonly clienteRepo: Repository<Cliente>,
    @InjectRepository(Producto) private readonly productoRepo: Repository<Producto>,
  ) {}

  async create(dto: CreatePedidoDto) {
    const cliente = await this.clienteRepo.findOne({ where: { id: dto.clienteId } });
    if (!cliente) throw new NotFoundException('Cliente no encontrado');
    if (!dto.productos || dto.productos.length === 0) {
      throw new BadRequestException('El pedido debe tener al menos un producto');
    }

    const pedido = this.pedidoRepo.create({
      fecha: dto.fecha || new Date().toISOString().slice(0, 10),
      estado: dto.estado ?? 0,
      observaciones: dto.observaciones || '',
      cliente,
    });
    const saved = await this.pedidoRepo.save(pedido);

    for (const item of dto.productos) {
      const producto = await this.productoRepo.findOne({ where: { id: item.productoId } });
      if (!producto) throw new NotFoundException(`Producto ${item.productoId} no encontrado`);
      const detalle = this.ppRepo.create({
        pedidoId: saved.id,
        productoId: producto.id,
        cantidad: item.cantidad || 1,
        pedido: saved,
        producto,
      });
      await this.ppRepo.save(detalle);
    }

    return this.findOne(saved.id);
  }

  findAll() {
    return this.pedidoRepo.find({
      relations: { cliente: true, pedidoProducto: { producto: true } },
      order: { id: 'DESC' },
    });
  }

  findOne(id: number) {
    return this.pedidoRepo.findOne({
      where: { id },
      relations: { cliente: true, pedidoProducto: { producto: true } },
    });
  }

  async update(id: number, updatePedidoDto: UpdatePedidoDto) {
    await this.pedidoRepo.update(id, {
      fecha: updatePedidoDto.fecha,
      estado: updatePedidoDto.estado,
      observaciones: updatePedidoDto.observaciones,
    } as any);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.ppRepo.delete({ pedidoId: id });
    await this.pedidoRepo.delete(id);
    return { deleted: true };
  }
}
