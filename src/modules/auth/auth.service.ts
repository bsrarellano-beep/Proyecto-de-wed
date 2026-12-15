import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'node:crypto';
import { compare, hash } from 'bcrypt';
import { ILike, Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { LoginAuthDto } from './dto/login-auth.dto';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ChangePasswordPublicDto } from './dto/change-password-public.dto';

const MINUTOS_RECUPERACION = 15;
const ESPERA_RECUPERACION_MS = 60_000;

export interface RespuestaSesion {
  user: { id: number; name: string; email: string };
  token: string;
  expiresIn: string;
}

@Injectable()
export class AuthService {
  private readonly tokensRecuperacion = new Map<
    string,
    { usuarioId: number; expira: number }
  >();
  private readonly ultimaSolicitud = new Map<string, number>();

  constructor(
    private jwtService: JwtService,
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  private datosPublicos(user: User) {
    return { id: user.id, name: user.name, email: user.email };
  }

  private crearSesion(user: User, recordar: boolean): RespuestaSesion {
    const expiresIn = recordar ? '30d' : '8h';
    const token = this.jwtService.sign(
      { email: user.email, id: user.id },
      { expiresIn },
    );
    return { user: this.datosPublicos(user), token, expiresIn };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private async enviarCorreo(
    para: string,
    asunto: string,
    texto: string,
  ): Promise<void> {
    if (process.env.SMTP_HOST) {
      try {
        const nodemailer = await import('nodemailer');
        const transporte = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: process.env.SMTP_SECURE === '1',
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });
        await transporte.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: para,
          subject: asunto,
          text: texto,
        });
        return;
      } catch (error) {
        console.error('No se pudo enviar el correo:', (error as Error).message);
      }
    }
    console.log('[RECUPERACIÓN DE CONTRASEÑA] ' + texto);
  }

  async funRegister(datos: RegisterAuthDto): Promise<RespuestaSesion> {
    const name = datos.name.trim();
    const email = datos.email.trim().toLowerCase();

    if (datos.confirmPassword !== datos.password) {
      throw new BadRequestException('Las contraseñas no coinciden.');
    }
    if (await this.userRepository.findOne({ where: { email } })) {
      throw new ConflictException('Este correo ya está registrado.');
    }
    if (await this.userRepository.findOne({ where: { name: ILike(name) } })) {
      throw new ConflictException('Este nombre de usuario ya está registrado.');
    }

    const usuario = this.userRepository.create({
      name,
      email,
      password: await hash(datos.password, 12),
    });
    const guardado = await this.userRepository.save(usuario);
    return this.crearSesion(guardado, false);
  }

  async login(credenciales: LoginAuthDto): Promise<RespuestaSesion> {
    const identificador = (credenciales.identificador || credenciales.email || '').trim().toLowerCase();
    const user = await this.userRepository.findOne({
      where: [{ email: identificador }, { name: ILike(identificador) }],
    });

    if (!user || !(await compare(credenciales.password, user.password))) {
      throw new UnauthorizedException(
        'Usuario, correo o contraseña incorrectos.',
      );
    }
    return this.crearSesion(user, Boolean(credenciales.rememberMe));
  }

  async forgotPassword(datos: ForgotPasswordDto) {
    const identificador = datos.identificador.trim().toLowerCase();
    const mensaje = `Si el correo o usuario está registrado, enviamos un enlace para crear una nueva contraseña. Vence en ${MINUTOS_RECUPERACION} minutos.`;
    const user = await this.userRepository.findOne({
      where: [{ email: identificador }, { name: ILike(identificador) }],
    });
    const previa = this.ultimaSolicitud.get(identificador) || 0;

    if (!user || Date.now() - previa < ESPERA_RECUPERACION_MS) {
      return { ok: true, mensaje };
    }
    this.ultimaSolicitud.set(identificador, Date.now());

    const token = randomBytes(32).toString('hex');
    this.tokensRecuperacion.set(this.hashToken(token), {
      usuarioId: user.id,
      expira: Date.now() + MINUTOS_RECUPERACION * 60_000,
    });

    const url = process.env.FRONTEND_URL || 'http://localhost:4200';
    const enlace = `${url}/auth/restablecer?token=${token}`;
    await this.enviarCorreo(
      user.email,
      'Recupera tu contraseña',
      `Para crear una nueva contraseña abre este enlace:\n${enlace}\n\nVence en ${MINUTOS_RECUPERACION} minutos y solo se puede usar una vez.`,
    );
    return { ok: true, mensaje };
  }

  async resetPassword(datos: ResetPasswordDto) {
    if (datos.password !== datos.confirmPassword) {
      throw new BadRequestException('Las contraseñas no coinciden.');
    }
    const clave = this.hashToken(datos.token);
    const registro = this.tokensRecuperacion.get(clave);
    if (!registro || registro.expira < Date.now()) {
      throw new BadRequestException(
        'El enlace no es válido o ya venció. Pide uno nuevo.',
      );
    }
    const user = await this.userRepository.findOne({
      where: { id: registro.usuarioId },
    });
    if (!user) {
      throw new BadRequestException('El enlace no es válido.');
    }
    user.password = await hash(datos.password, 12);
    await this.userRepository.save(user);
    this.tokensRecuperacion.delete(clave);
    return {
      ok: true,
      mensaje: 'Contraseña actualizada. Ya puedes iniciar sesión.',
    };
  }

  async changePassword(usuarioId: number, datos: ChangePasswordDto) {
    const user = await this.userRepository.findOne({
      where: { id: usuarioId },
    });
    if (!user) {
      throw new UnauthorizedException('La contraseña actual es incorrecta.');
    }
    return this.actualizarClave(user, datos);
  }

  async changePasswordPublic(datos: ChangePasswordPublicDto) {
    const identificador = datos.identificador.trim().toLowerCase();
    const user = await this.userRepository.findOne({
      where: [{ email: identificador }, { name: ILike(identificador) }],
    });
    if (!user) {
      throw new UnauthorizedException('Usuario o correo incorrectos.');
    }
    return this.actualizarClave(user, datos);
  }

  private async actualizarClave(user: User, datos: ChangePasswordDto) {
    if (datos.newPassword !== datos.confirmPassword) {
      throw new BadRequestException('Las contraseñas nuevas no coinciden.');
    }
    if (!(await compare(datos.currentPassword, user.password))) {
      throw new UnauthorizedException('La contraseña actual es incorrecta.');
    }
    user.password = await hash(datos.newPassword, 12);
    await this.userRepository.save(user);
    return { ok: true, mensaje: 'Contraseña cambiada correctamente.' };
  }
}
