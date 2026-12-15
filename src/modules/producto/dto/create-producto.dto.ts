import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDecimal,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateProductoDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @Transform(({ value }) => {
    if (value === null || value === undefined || value === '') {
      return value;
    }
    const numero = Number(String(value).replace(',', '.'));
    return Number.isFinite(numero) ? numero.toFixed(2) : value;
  })
  @IsDecimal({ decimal_digits: '2' })
  @IsNotEmpty()
  precio: number;

  @IsInt()
  @IsNotEmpty()
  stock: number;

  @IsOptional()
  @IsString()
  imagen?: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsBoolean()
  estado?: boolean;

  @IsInt()
  @IsNotEmpty()
  categoriaId: number;
}
