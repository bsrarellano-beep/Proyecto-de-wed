import { BadRequestException, ConflictException, HttpException, Injectable, NotFoundException } from '@nestjs/common';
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
    const existingUser = await this.userRepository.findOne({
      where: { email: objUser.email },
    });
    if (existingUser) throw new ConflictException('El correo ya está registrado');

    const { password } = objUser;
    const plainToHash = await hash(password, 12);
    const saved = await this.userRepository.save({ ...objUser, password: plainToHash });

    return { id: saved.id, name: saved.name, email: saved.email };
  }

  async login(credenciales: LoginAuthDto) {
    const { email, identificador, password } = credenciales;
    const loginId = (email ?? identificador ?? '').trim();
    const user = await this.userRepository.findOne({
      where: loginId.includes('@') ? { email: loginId } : { name: loginId },
    });
    if (!user) throw new HttpException('Usuario no encontrado', 404);

    const verificarPass = await compare(password, user.password);
    if (!verificarPass) throw new HttpException('Password inválido', 401);

    const payload = { email: user.email, id: user.id };
    const token = this.jwtService.sign(payload);
    return {
      user: { id: user.id, name: user.name, email: user.email },
      token,
    };
  }

  async forgotPassword(identificador: string) {
    const email = (identificador ?? '').trim().toLowerCase();
    const generic = { ok: true, message: 'Si el correo existe, recibirás un enlace de recuperación.' };
    if (!email) return generic;

    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) return generic;

    const token = this.jwtService.sign(
      { sub: user.id, email: user.email, purpose: 'reset' },
      { expiresIn: '15m' },
    );
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:4200';
    const resetLink = `${frontendUrl}/auth/reset-password?token=${token}`;

    try {
      await this.sendResetEmail(user.email, resetLink);
    } catch (err) {
      console.error('[RECUPERAR] Falló envío de correo, respaldo en consola:', err);
      console.log(`[RECUPERAR] Enlace: ${resetLink}`);
    }
    return { ok: true, message: 'Si el correo está registrado, recibirás un enlace de recuperación' };
  }

  private async sendResetEmail(to: string, resetLink: string) {
    const nodemailer = await import('nodemailer');
    const host = process.env.MAIL_HOST || 'smtp.gmail.com';
    const port = Number(process.env.MAIL_PORT || 587);
    const user = process.env.MAIL_USER;
    const pass = process.env.MAIL_PASS;

    if (!user || !pass) {
      console.log(`[RECUPERAR] MAIL_USER/MAIL_PASS no configurados. Enlace: ${resetLink}`);
      return;
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: process.env.MAIL_FROM || `"Soporte" <${user}>`,
      to,
      subject: 'Recuperación de contraseña',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px">
          <h2 style="color:#4f46e5">Recuperación de contraseña</h2>
          <p>Recibimos una solicitud para restablecer tu contraseña.</p>
          <p><a href="${resetLink}" style="display:inline-block;background:#4f46e5;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">Restablecer contraseña</a></p>
          <p>O copia este enlace: <br><a href="${resetLink}">${resetLink}</a></p>
          <p style="color:#6b7280;font-size:14px">Este enlace expira en 15 minutos.</p>
        </div>
      `,
    });
    console.log(`[RECUPERAR] Correo de recuperación enviado a ${to}`);
  }

  async resetPassword(body: { token: string; password: string; confirmPassword: string }) {
    if (!body?.token) throw new BadRequestException('Token requerido');
    if (!body?.password || body.password.length < 6) throw new BadRequestException('La contraseña debe tener al menos 6 caracteres');
    if (body.password !== body.confirmPassword) throw new BadRequestException('Las contraseñas no coinciden');
    let payload: any;
    try {
      payload = this.jwtService.verify(body.token);
    } catch {
      throw new BadRequestException('Token inválido o expirado');
    }
    if (payload?.purpose !== 'reset') throw new BadRequestException('Token inválido');
    const user = await this.userRepository.findOne({ where: { id: payload.sub } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    user.password = await hash(body.password, 12);
    await this.userRepository.save(user);
    return { ok: true, message: 'Contraseña actualizada correctamente.' };
  }

  async changePasswordPublic(body: { identificador: string; currentPassword: string; newPassword: string; confirmPassword: string }) {
    const loginId = (body?.identificador ?? '').trim();
    const user = await this.userRepository.findOne({
      where: loginId.includes('@') ? { email: loginId } : { name: loginId },
    });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    const ok = await compare(body.currentPassword ?? '', user.password);
    if (!ok) throw new BadRequestException('Contraseña actual incorrecta');
    if (!body?.newPassword || body.newPassword.length < 6) throw new BadRequestException('Nueva contraseña inválida');
    if (body.newPassword !== body.confirmPassword) throw new BadRequestException('Las contraseñas no coinciden');
    user.password = await hash(body.newPassword, 12);
    await this.userRepository.save(user);
    return { ok: true, mensaje: 'Contraseña actualizada correctamente.' };
  }
}
