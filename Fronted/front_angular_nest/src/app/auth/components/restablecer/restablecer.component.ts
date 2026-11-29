import { Component, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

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
  selector: 'app-restablecer',
  templateUrl: './restablecer.component.html',
  styleUrl: './restablecer.component.scss'
})
export class RestablecerComponent {
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);

  readonly token = this.route.snapshot.queryParamMap.get('token') || '';
  enviado = false;
  cargando = false;
  mensajeExito = '';
  errorMensaje = '';

  claveForm = new FormGroup({
    password: new FormControl('', [Validators.required, claveSegura]),
    confirmPassword: new FormControl('', [Validators.required])
  }, { validators: contraseniasIguales });

  guardarClave(): void {
    this.enviado = true;
    this.errorMensaje = '';

    if (!this.token) {
      this.errorMensaje = 'El enlace no es válido. Solicita uno nuevo.';
      return;
    }
    if (this.claveForm.invalid) {
      this.claveForm.markAllAsTouched();
      return;
    }

    this.cargando = true;
    const { password, confirmPassword } = this.claveForm.getRawValue();
    this.authService.restablecer({
      token: this.token,
      password: String(password),
      confirmPassword: String(confirmPassword)
    }).subscribe({
      next: (respuesta) => {
        this.mensajeExito = respuesta.mensaje;
        this.cargando = false;
      },
      error: (error) => {
        this.errorMensaje = error?.error?.message || 'No se pudo actualizar la contraseña. Intenta de nuevo.';
        this.cargando = false;
      }
    });
  }
}
