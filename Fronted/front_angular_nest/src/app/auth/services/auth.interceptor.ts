import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenService } from './token.service';

export const authInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const token = inject(TokenService).obtener();
  const peticionAutenticada = token && !peticion.headers.has('Authorization')
    ? peticion.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : peticion;
  return siguiente(peticionAutenticada);
};
