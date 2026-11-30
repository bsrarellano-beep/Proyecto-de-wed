import { IsEmail, IsNotEmpty, IsOptional, MaxLength, MinLength } from 'class-validator';

export class LoginAuthDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsNotEmpty()
  identificador?: string;

  @MinLength(6)
  @MaxLength(25)
  @IsNotEmpty()
  password!: string;
}
