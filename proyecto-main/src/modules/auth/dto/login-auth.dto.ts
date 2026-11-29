import { IsBoolean, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

export class LoginAuthDto {
  @IsNotEmpty({ message: 'Escribe tu usuario o correo electrónico.' })
  @MaxLength(255, { message: 'El usuario o correo es demasiado largo.' })
  identificador!: string;

  @IsNotEmpty({ message: 'Escribe tu contraseña.' })
  @MaxLength(72, { message: 'La contraseña es demasiado larga.' })
  password!: string;

  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;
}
