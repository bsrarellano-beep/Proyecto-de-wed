import { Component, OnInit, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

const iguales: ValidatorFn = (g: AbstractControl): ValidationErrors | null => {
  const a = g.get('newPassword')?.value;
  const b = g.get('confirmPassword')?.value;
  return a && b && a !== b ? { noCoinciden: true } : null;
};

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss'
})
export class ResetPasswordComponent implements OnInit {
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  token = '';
  enviado = false;
  cargando = false;
  mensaje = '';
  error = '';

  form = new FormGroup({
    newPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
    confirmPassword: new FormControl('', [Validators.required])
  }, { validators: iguales });

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    if (!this.token) this.error = 'El enlace de recuperación no es válido o falta el token.';
  }

  enviar() {
    this.enviado = true;
    this.error = '';
    this.mensaje = '';
    if (!this.token) { this.error = 'Token de recuperación no encontrado.'; return; }
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.cargando = true;
    const { newPassword, confirmPassword } = this.form.getRawValue();
    this.authService.resetPassword(this.token, String(newPassword ?? ''), String(confirmPassword ?? '')).subscribe({
      next: (res: any) => {
        this.cargando = false;
        this.mensaje = res?.message || res?.mensaje || 'Contraseña actualizada correctamente.';
        setTimeout(() => this.router.navigate(['/auth/login']), 1500);
      },
      error: (err: any) => {
        this.cargando = false;
        this.error = err?.status === 0 ? 'No se pudo conectar con el servidor.' : (err?.error?.message || 'No se pudo restablecer la contraseña.');
      }
    });
  }
}
