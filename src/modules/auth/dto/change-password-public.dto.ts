import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ChangePasswordDto } from './change-password.dto';

export class ChangePasswordPublicDto extends ChangePasswordDto {
  @IsNotEmpty({ message: 'Escribe tu usuario o correo.' })
  @IsString()
  @MaxLength(255)
  identificador!: string;
}
