import { Component, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LayoutService } from '../../../admin/layout/service/app.layout.service';
import { AuthService } from '../../services/auth.service';

const usuarioValido: ValidatorFn = (control: AbstractControl) => {
  const valor = String(control.value ?? '').trim();
  if (valor.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
    return { correoInvalido: true };
  }
  return null;
};

const claveSegura: ValidatorFn = (control: AbstractControl) => {
  const valor = String(control.value ?? '');
  if (!valor) return null;
  return /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(valor) ? null : { debil: true };
};

const clavesCambioIguales: ValidatorFn = (grupo: AbstractControl) => {
  const nueva = grupo.get('newPassword')?.value;
  const confirmacion = grupo.get('confirmPassword')?.value;
  return nueva && nueva === confirmacion ? null : { noCoinciden: true };
};

const clavesRegistroIguales: ValidatorFn = (grupo: AbstractControl) => {
  const clave = grupo.get('password')?.value;
  const confirmacion = grupo.get('confirmPassword')?.value;
  return clave && clave === confirmacion ? null : { noCoinciden: true };
};

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  public layoutService = inject(LayoutService);
  private authService = inject(AuthService);
  private router = inject(Router);

  enviado = false;
  cargando = false;
  errorMensaje = '';

  modalCambiarClave = false;
  cambioEnviado = false;
  cambioCargando = false;
  cambioError = '';
  cambioExito = '';

  modalRegistro = false;
  registroEnviado = false;
  registroCargando = false;
  registroError = '';
  registroExito = '';

  loginForm = new FormGroup({
    identificador: new FormControl('', [Validators.required, Validators.maxLength(255), usuarioValido]),
    password: new FormControl('', [Validators.required]),
    rememberMe: new FormControl(false)
  });

  claveForm = new FormGroup({
    identificador: new FormControl('', [Validators.required, Validators.maxLength(255), usuarioValido]),
    currentPassword: new FormControl('', [Validators.required]),
    newPassword: new FormControl('', [Validators.required, claveSegura]),
    confirmPassword: new FormControl('', [Validators.required])
  }, { validators: clavesCambioIguales });

  registroForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.maxLength(50)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, claveSegura]),
    confirmPassword: new FormControl('', [Validators.required])
  }, { validators: clavesRegistroIguales });

  funIngresar(): void {
    this.enviado = true;
    this.errorMensaje = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.authService.login({
      identificador: String(this.loginForm.get('identificador')?.value ?? '').trim(),
      password: String(this.loginForm.get('password')?.value ?? ''),
      rememberMe: Boolean(this.loginForm.get('rememberMe')?.value)
    }).subscribe({
      next: () => this.router.navigate(['/admin']),
      error: (error) => {
        this.errorMensaje = this.mensajeError(error) || 'No se pudo iniciar sesión. Intenta de nuevo.';
        this.cargando = false;
      }
    });
  }

  abrirCambiarClave(): void {
    this.cambioEnviado = false;
    this.cambioError = '';
    this.cambioExito = '';
    this.claveForm.reset({
      identificador: String(this.loginForm.get('identificador')?.value ?? ''),
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    this.modalCambiarClave = true;
  }

  cambiarClave(): void {
    this.cambioEnviado = true;
    this.cambioError = '';
    this.cambioExito = '';

    if (this.claveForm.invalid) {
      this.claveForm.markAllAsTouched();
      return;
    }

    this.cambioCargando = true;
    const datos = this.claveForm.getRawValue();
    this.authService.cambiarClaveDesdeLogin({
      identificador: String(datos.identificador ?? '').trim(),
      currentPassword: String(datos.currentPassword ?? ''),
      newPassword: String(datos.newPassword ?? ''),
      confirmPassword: String(datos.confirmPassword ?? '')
    }).subscribe({
      next: (respuesta) => {
        this.cambioExito = respuesta.mensaje || 'Contraseña actualizada correctamente.';
        this.cambioEnviado = false;
        this.cambioCargando = false;
        this.claveForm.reset({
          identificador: String(datos.identificador ?? '').trim(),
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      },
      error: (error) => {
        this.cambioError = this.mensajeError(error) || 'No se pudo cambiar la contraseña. Intenta de nuevo.';
        this.cambioCargando = false;
      }
    });
  }

  abrirRegistro(): void {
    this.registroEnviado = false;
    this.registroError = '';
    this.registroExito = '';
    this.registroForm.reset({
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
    this.modalRegistro = true;
  }

  crearCuenta(): void {
    this.registroEnviado = true;
    this.registroError = '';
    this.registroExito = '';

    if (this.registroForm.invalid) {
      this.registroForm.markAllAsTouched();
      return;
    }

    this.registroCargando = true;
    const datos = this.registroForm.getRawValue();
    this.authService.registrar({
      name: String(datos.name ?? '').trim(),
      email: String(datos.email ?? '').trim(),
      password: String(datos.password ?? ''),
      confirmPassword: String(datos.confirmPassword ?? '')
    }).subscribe({
      next: () => {
        this.registroExito = 'Cuenta creada correctamente. Ya puedes iniciar sesión.';
        this.registroEnviado = false;
        this.registroCargando = false;
        this.registroForm.reset({
          name: '',
          email: '',
          password: '',
          confirmPassword: ''
        });
      },
      error: (error) => {
        this.registroError = this.mensajeError(error) || 'No se pudo crear la cuenta. Intenta de nuevo.';
        this.registroCargando = false;
      }
    });
  }

  private mensajeError(error: any): string {
    const cuerpo = error?.error;
    if (typeof cuerpo?.message === 'string') return cuerpo.message;
    if (Array.isArray(cuerpo?.message)) return cuerpo.message.join(', ');
    return '';
  }
}
