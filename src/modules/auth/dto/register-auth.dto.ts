import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterAuthDto {
  @IsNotEmpty({ message: 'Escribe un nombre de usuario.' })
  @IsString()
  @MaxLength(50, { message: 'El usuario no puede superar los 50 caracteres.' })
  name!: string;

  @IsEmail({}, { message: 'Escribe un correo electrónico válido.' })
  @MaxLength(255)
  email!: string;

  @IsNotEmpty({ message: 'Escribe una contraseña.' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)/, {
    message: 'La contraseña debe incluir letras y números.',
  })
  password!: string;

  @IsNotEmpty({ message: 'Confirma tu contraseña.' })
  confirmPassword!: string;
}
