import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginAuthDto } from './dto/login-auth.dto';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ChangePasswordPublicDto } from './dto/change-password-public.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  registerUser(@Body() userObj: RegisterAuthDto) {
    return this.authService.funRegister(userObj);
  }

  @Post('login')
  login(@Body() credenciales: LoginAuthDto) {
    if (!credenciales.identificador && credenciales.email) {
      credenciales.identificador = credenciales.email;
    }
    return this.authService.login(credenciales);
  }

  @Post('forgot-password')
  forgotPassword(@Body() datos: ForgotPasswordDto) {
    return this.authService.forgotPassword(datos);
  }

  @Post('reset-password')
  resetPassword(@Body() datos: ResetPasswordDto) {
    return this.authService.resetPassword(datos);
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  changePassword(
    @Req() req: Request & { user: { id: number } },
    @Body() datos: ChangePasswordDto,
  ) {
    return this.authService.changePassword(req.user.id, datos);
  }

  @Post('change-password-public')
  changePasswordPublic(@Body() datos: ChangePasswordPublicDto) {
    return this.authService.changePasswordPublic(datos);
  }
}
