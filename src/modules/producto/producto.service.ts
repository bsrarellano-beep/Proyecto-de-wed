import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categoria } from '../categoria/entities/categoria.entity';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { Producto } from './entities/producto.entity';

@Injectable()
export class ProductoService {
  constructor(
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
  ) {}

  create(createProductoDto: CreateProductoDto) {
    const producto = this.productoRepository.create(
      this.mapDto(createProductoDto),
    );
    return this.productoRepository.save(producto);
  }

  findAll() {
    return this.productoRepository.find({
      relations: { categoria: true },
      order: { id: 'DESC' },
    });
  }

  findOne(id: number) {
    return this.productoRepository.findOne({
      where: { id },
      relations: { categoria: true },
    });
  }

  async update(id: number, updateProductoDto: UpdateProductoDto) {
    const producto = await this.productoRepository.preload({
      id,
      ...this.mapDto(updateProductoDto),
    });
    if (!producto) {
      return null;
    }
    return this.productoRepository.save(producto);
  }

  async remove(id: number) {
    const producto = await this.findOne(id);
    if (!producto) {
      return null;
    }
    return this.productoRepository.remove(producto);
  }

  queryBuilder(alias: string) {
    return this.productoRepository.createQueryBuilder(alias);
  }

  async uploadImagen(file: Express.Multer.File, id: number) {
    const producto = await this.findOne(id);
    if (!producto) {
      return null;
    }
    return this.productoRepository.update({ id }, { image: file.filename });
  }

  private mapDto(dto: Partial<CreateProductoDto>): Partial<Producto> {
    const changes: Partial<Producto> = {};
    if (dto.nombre !== undefined) changes.nombre = dto.nombre;
    if (dto.precio !== undefined) changes.precio = Number(dto.precio);
    if (dto.stock !== undefined) changes.stock = dto.stock;
    if (dto.imagen !== undefined) changes.image = dto.imagen;
    if (dto.descripcion !== undefined) changes.descripcion = dto.descripcion;
    if (dto.estado !== undefined) changes.estado = dto.estado;
    if (dto.categoriaId !== undefined) changes.categoria = { id: dto.categoriaId } as Categoria;
    return changes;
  }
}
