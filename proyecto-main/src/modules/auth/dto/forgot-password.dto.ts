import { IsNotEmpty, MaxLength } from 'class-validator';

export class ForgotPasswordDto {
  @IsNotEmpty({ message: 'Escribe tu correo o usuario.' })
  @MaxLength(255)
  identificador!: string;
}
