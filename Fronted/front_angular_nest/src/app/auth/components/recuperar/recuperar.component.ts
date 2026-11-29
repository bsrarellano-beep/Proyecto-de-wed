import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-recuperar',
  templateUrl: './recuperar.component.html',
  styleUrl: './recuperar.component.scss'
})
export class RecuperarComponent {
  private authService = inject(AuthService);

  enviado = false;
  cargando = false;
  mensajeExito = '';
  errorMensaje = '';

  correoForm = new FormGroup({
    identificador: new FormControl('', [Validators.required, Validators.maxLength(255)])
  });

  enviarEnlace(): void {
    this.enviado = true;
    this.errorMensaje = '';
    this.mensajeExito = '';

    if (this.correoForm.invalid) {
      this.correoForm.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.authService.recuperar(String(this.correoForm.get('identificador')?.value ?? '').trim()).subscribe({
      next: (respuesta) => {
        this.mensajeExito = respuesta.mensaje;
        this.cargando = false;
      },
      error: (error) => {
        this.errorMensaje = error?.error?.message || 'No se pudo enviar el enlace. Intenta de nuevo.';
        this.cargando = false;
      }
    });
  }
}
