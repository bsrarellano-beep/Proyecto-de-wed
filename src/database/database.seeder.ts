import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { compare, hash } from 'bcrypt';
import { DataSource } from 'typeorm';
import { Categoria } from '../modules/categoria/entities/categoria.entity';
import { Persona } from '../modules/persona/entities/persona.entity';
import { Role } from '../modules/role/entities/role.entity';
import { User } from '../modules/users/entities/user.entity';

@Injectable()
export class DatabaseSeederService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseSeederService.name);

  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async onModuleInit() {
    await this.ensureSchema();
    await this.seedCategoria();
    await this.seedUser({
      email: 'admin@gmail.com',
      password: '123456',
      name: 'Admin',
      nombres: 'Administrador',
      apellidos: 'Sistema',
      role: { nombre: 'ADMIN', detalle: 'Administrador del sistema' }
    });
    await this.seedUser({
      email: 'bsr.arellano@yavirac.edu.ec',
      password: '123456',
      name: 'Bryan Arellano',
      nombres: 'Bryan',
      apellidos: 'Arellano',
      role: { nombre: 'USUARIO', detalle: 'Usuario del sistema' }
    });
  }

  private async ensureSchema() {
    const queryRunner = this.dataSource.createQueryRunner();
    const needsSync = !(await queryRunner.hasTable('user'));
    await queryRunner.release();

    if (needsSync) {
      await this.dataSource.synchronize();
      this.logger.log('Esquema inicial creado automáticamente.');
    }
  }

  private async seedCategoria() {
    const categoriaRepository = this.dataSource.getRepository(Categoria);
    const categoria = await categoriaRepository.findOne({
      where: { nombre: 'General' },
    });

    if (!categoria) {
      await categoriaRepository.save(
        categoriaRepository.create({
          nombre: 'General',
          detalle: 'Categoría por defecto',
        }),
      );
    }
  }

  private async seedUser(data: {
    email: string;
    password: string;
    name: string;
    nombres: string;
    apellidos: string;
    role: { nombre: string; detalle: string };
  }) {
    const userRepository = this.dataSource.getRepository(User);
    let user = await userRepository.findOne({ where: { email: data.email } });

    if (!user) {
      user = userRepository.create({
        name: data.name,
        email: data.email,
        password: await hash(data.password, 12),
      });
      user = await userRepository.save(user);
      this.logger.log(`Usuario creado: ${data.email}`);
    } else if (!(await compare(data.password, user.password))) {
      user.password = await hash(data.password, 12);
      await userRepository.save(user);
      this.logger.log(`Password restablecida: ${data.email}`);
    }

    const personaRepository = this.dataSource.getRepository(Persona);
    const persona = await personaRepository.findOne({
      where: { user: { id: user.id } },
    });

    if (!persona) {
      await personaRepository.save(
        personaRepository.create({
          nombres: data.nombres,
          apellidos: data.apellidos,
          user,
        }),
      );
    }

    const roleRepository = this.dataSource.getRepository(Role);
    let role = await roleRepository.findOne({
      where: { nombre: data.role.nombre },
      relations: { users: true },
    });

    if (!role) {
      role = roleRepository.create({
        ...data.role,
        users: [user],
      });
    } else if (!role.users?.some((item) => item.id === user.id)) {
      role.users = [...(role.users ?? []), user];
    }

    await roleRepository.save(role);
  }
}
