import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent {
  private authService = inject(AuthService);
  enviado = false;
  cargando = false;
  mensaje = '';
  error = '';

  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  });

  enviar() {
    this.enviado = true;
    this.error = '';
    this.mensaje = '';
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.cargando = true;
    const email = String(this.form.value.email ?? '').trim();
    this.authService.forgotPassword(email).subscribe({
      next: (res: any) => {
        this.cargando = false;
        this.mensaje = res?.message || res?.mensaje || 'Si el correo existe, recibirás un enlace de recuperación.';
      },
      error: (err: any) => {
        this.cargando = false;
        this.error = err?.status === 0 ? 'No se pudo conectar con el servidor.' : (err?.error?.message || 'No se pudo enviar el enlace.');
      }
    });
  }
}
