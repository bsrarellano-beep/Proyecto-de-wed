import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LayoutService } from '../../../admin/layout/service/app.layout.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

  public layoutService = inject(LayoutService);
  private authService = inject(AuthService);
  private router = inject(Router);

  cargando = false;
  errorMensaje = '';
  recuperando = false;
  mensajeRecuperacion = '';
  errorRecuperacion = '';

  loginForm = new FormGroup({
    email: new FormControl("", [Validators.email, Validators.required]),
    password: new FormControl("", [Validators.required, Validators.minLength(6)])
  });

  funIngresar() {
    this.errorMensaje = '';
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.cargando = true;
    this.authService.loginConNest(this.loginForm.value).subscribe({
      next: (res) => {
        console.log(res);
        this.cargando = false;
        this.router.navigate(['/admin']);
      },
      error: (error) => {
        console.error('Error login:', error);
        this.cargando = false;
        if (error?.status === 0) {
          this.errorMensaje = 'No se pudo conectar con el servidor. Verifica que el backend esté en http://127.0.0.1:3000.';
        } else if (error?.status === 400) {
          const msg = error?.error?.message;
          this.errorMensaje = Array.isArray(msg) ? msg.join(', ') : (msg || 'Datos inválidos. Revisa email y contraseña (mínimo 6 caracteres).');
        } else if (error?.status === 404) {
          this.errorMensaje = error?.error?.message || 'Endpoint no encontrado. Verifica que el backend esté corriendo.';
        } else {
          const msg = error?.error?.message;
          this.errorMensaje = Array.isArray(msg) ? msg.join(', ') : (msg || 'No se pudo iniciar sesión.');
        }
      }
    });
  }

  olvidarContrasena() {
    this.mensajeRecuperacion = '';
    this.errorRecuperacion = '';
    const emailCtrl = this.loginForm.get('email');
    const email = String(emailCtrl?.value ?? '').trim();
    if (!email || emailCtrl?.invalid) {
      emailCtrl?.markAsTouched();
      this.errorRecuperacion = 'Escribe un correo electrónico válido antes de recuperar la contraseña.';
      return;
    }
    this.recuperando = true;
    this.authService.forgotPassword(email).subscribe({
      next: (res: any) => {
        this.recuperando = false;
        this.mensajeRecuperacion = res?.message || 'Si el correo está registrado, recibirás un enlace de recuperación.';
      },
      error: (error: any) => {
        this.recuperando = false;
        this.errorRecuperacion = error?.status === 0
          ? 'No se pudo conectar con el servidor.'
          : (error?.error?.message || 'No se pudo enviar el enlace de recuperación.');
      }
    });
  }
}