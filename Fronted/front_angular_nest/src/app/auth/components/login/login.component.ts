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

  loginForm = new FormGroup({
    email: new FormControl('', [Validators.email, Validators.required]),
    password: new FormControl('', [Validators.required])
  });

  funIngresar() {
    this.errorMensaje = '';
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.cargando = true;
    this.authService.loginConNest(this.loginForm.value).subscribe({
      next: () => {
        this.cargando = false;
        this.router.navigate(['/admin']);
      },
      error: (error: any) => {
        this.cargando = false;
        const msg = error?.error?.message;
        this.errorMensaje = Array.isArray(msg) ? msg.join(', ') : (msg || 'Credenciales incorrectas o servidor no disponible.');
      }
    });
  }
}