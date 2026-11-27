import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginAuthDto } from './dto/login-auth.dto';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { hash, compare } from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  async funRegister(objUser: RegisterAuthDto) {
    const { password } = objUser; // capturamos solo password de todo el objeto
    const plainToHash = await hash(password, 12); // para encriptar la contraseña

    objUser = { ...objUser, password: plainToHash };
    // almacena todos los datos excepto el password que fue sacado y guarda un nuevo password

    return this.userRepository.save(objUser); // para guardar en la BDD
  }

  async login(credenciales: LoginAuthDto) {
    const { email, password } = credenciales; // en este caso necesitamos los dos campos
    const user = await this.userRepository.findOne({
      where: {
        email: email,
      },
    });
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const verificarPass = await compare(password, user.password);

    if (!verificarPass) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const payload = { email: user.email, id: user.id };
    const token = this.jwtService.sign(payload);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      token,
    };
  }
}
