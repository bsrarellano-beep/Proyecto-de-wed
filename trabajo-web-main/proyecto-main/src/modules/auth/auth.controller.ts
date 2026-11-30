import { Body, Controller, Post } from '@nestjs/common';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { AuthService } from './auth.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  registerUser(@Body() userObj: RegisterAuthDto) {
    console.log(userObj);
    return this.authService.funRegister(userObj);
  }

  @Post('login')
  login(@Body() credenciales: LoginAuthDto) {
    return this.authService.login(credenciales);
  }

  @Post('forgot-password')
  forgotPassword(@Body() body: { email?: string; identificador?: string }) {
    return this.authService.forgotPassword(body?.email ?? body?.identificador ?? '');
  }

  @Post('reset-password')
  resetPassword(@Body() body: { token: string; password?: string; newPassword?: string; confirmPassword?: string }) {
    const newPassword = body?.newPassword ?? body?.password ?? '';
    const confirmPassword = body?.confirmPassword ?? newPassword;
    return this.authService.resetPassword({ token: body?.token, password: newPassword, confirmPassword });
  }

  @Post('change-password-public')
  changePasswordPublic(@Body() body: { identificador: string; currentPassword: string; newPassword: string; confirmPassword: string }) {
    return this.authService.changePasswordPublic(body);
  }
}
