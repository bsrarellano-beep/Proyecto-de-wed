import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { Cliente } from './entities/cliente.entity';

@Injectable()
export class ClienteService {
  constructor(
    @InjectRepository(Cliente)
    private readonly repo: Repository<Cliente>,
  ) {}

  create(createClienteDto: CreateClienteDto) {
    const cliente = this.repo.create(createClienteDto);
    return this.repo.save(cliente);
  }

  findAll() {
    return this.repo.find({ order: { id: 'DESC' } });
  }

  async buscar(q: string) {
    if (!q) return [];
    return this.repo.find({
      where: [
        { dni: Like(`%${q}%`) },
        { nombre_completo: Like(`%${q}%`) },
      ],
      take: 10,
    });
  }

  findOne(id: number) {
    return this.repo.findOne({ where: { id } });
  }

  async update(id: number, updateClienteDto: UpdateClienteDto) {
    await this.repo.update(id, updateClienteDto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.repo.delete(id);
    return { deleted: true };
  }
}
