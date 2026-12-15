import { IsBoolean, IsNotEmpty, IsOptional, MaxLength, ValidateIf } from 'class-validator';

export class LoginAuthDto {
  @ValidateIf((o) => !o.email)
  @IsNotEmpty({ message: 'Escribe tu usuario o correo electrónico.' })
  @MaxLength(100, { message: 'El usuario o correo es demasiado largo.' })
  identificador?: string;

  @IsOptional()
  @MaxLength(100)
  email?: string;

  @IsNotEmpty({ message: 'Escribe tu contraseña.' })
  @MaxLength(72, { message: 'La contraseña es demasiado larga.' })
  password!: string;

  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;
}
