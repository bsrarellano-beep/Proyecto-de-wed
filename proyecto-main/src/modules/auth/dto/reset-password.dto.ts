import { IsNotEmpty, Matches, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsNotEmpty({ message: 'El enlace de recuperación no es válido.' })
  token!: string;

  @IsNotEmpty({ message: 'Escribe la nueva contraseña.' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)/, {
    message: 'La contraseña debe incluir letras y números.',
  })
  password!: string;

  @IsNotEmpty({ message: 'Confirma la nueva contraseña.' })
  confirmPassword!: string;
}
