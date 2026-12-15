import { Component, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LayoutService } from '../../../admin/layout/service/app.layout.service';

const claveSegura: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const valor = String(control.value ?? '');
  if (!valor) return null;
  return /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(valor) ? null : { debil: true };
};

const contraseniasIguales: ValidatorFn = (grupo: AbstractControl): ValidationErrors | null => {
  const clave = grupo.get('password')?.value;
  const confirmacion = grupo.get('confirmPassword')?.value;
  return clave && clave === confirmacion ? null : { noCoinciden: true };
};

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  public layoutService = inject(LayoutService);
  private authService = inject(AuthService);
  private router = inject(Router);

  enviado = false;
  cargando = false;
  errorMensaje = '';

  registerForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.maxLength(50)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, claveSegura]),
    confirmPassword: new FormControl('', [Validators.required])
  }, { validators: contraseniasIguales });

  crearCuenta(): void {
    this.enviado = true;
    this.errorMensaje = '';

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.cargando = true;
    const { name, email, password, confirmPassword } = this.registerForm.getRawValue();
    this.authService.registro({
      name: String(name).trim(),
      email: String(email).trim(),
      password: String(password),
      confirmPassword: String(confirmPassword)
    }).subscribe({
      next: (res) => {
        this.cargando = false;
        if (res?.token) {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/auth/login']);
        }
      },
      error: (error: any) => {
        this.errorMensaje = this.mensajeError(error);
        this.cargando = false;
      }
    });
  }

  private mensajeError(error: any): string {
    const cuerpo = error?.error;
    if (typeof cuerpo?.message === 'string') return cuerpo.message;
    if (Array.isArray(cuerpo?.message)) return cuerpo.message.join(', ');
    return 'No se pudo crear la cuenta. Intenta de nuevo.';
  }
}
