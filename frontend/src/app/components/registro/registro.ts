import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrls: ['./registro.scss']
})
export class Registro {
  dni = signal('');
  nombre = signal('');
  apellidoPaterno = signal('');
  apellidoMaterno = signal('');
  username = signal('');
  email = signal('');
  telefono = signal('');
  password = signal('');
  confirmPassword = signal('');
  showPassword = signal(false);
  showConfirmPassword = signal(false);
  isLoading = signal(false);
  errorMessage = signal('');
  acceptTerms = signal(false);

  isLoadingDni = false;
  dniError: string | null = null;

  constructor(private http: HttpClient) {}

  onDniChange(value: string) {
    this.dni.set(value);
    this.dniError = null;

    if (value.length === 8) {
      this.isLoadingDni = true;
      this.http.get<any>(`http://localhost:8080/auth/validar-dni?dni=${value}`).subscribe({
        next: (data) => {
          if (data) {
            this.nombre.set(data.nombres || '');
            this.apellidoPaterno.set(data.apellidoPaterno || '');
            this.apellidoMaterno.set(data.apellidoMaterno || '');
          } else {
            this.dniError = 'DNI no encontrado.';
            this.nombre.set('');
            this.apellidoPaterno.set('');
            this.apellidoMaterno.set('');
          }
          this.isLoadingDni = false;
        },
        error: () => {
          this.dniError = 'Error al consultar el DNI.';
          this.isLoadingDni = false;
          this.nombre.set('');
          this.apellidoPaterno.set('');
          this.apellidoMaterno.set('');
        }
      });
    } else {
      this.nombre.set('');
      this.apellidoPaterno.set('');
      this.apellidoMaterno.set('');
    }
  }

  get passwordsMatch(): boolean {
    return this.password() === this.confirmPassword() && this.confirmPassword().length > 0;
  }

  get isPasswordStrong(): boolean {
    const pwd = this.password();
    return pwd.length >= 8 && /[A-Z]/.test(pwd) && /[0-9]/.test(pwd);
  }

  get isFormValid(): boolean {
    return (
      this.dni().trim().length === 8 &&
      this.nombre().trim() !== '' &&
      this.apellidoPaterno().trim() !== '' &&
      this.apellidoMaterno().trim() !== '' &&
      this.username().trim() !== '' &&
      this.email().trim() !== '' &&
      this.telefono().trim() !== '' &&
      this.password().length >= 8 &&
      this.passwordsMatch &&
      this.acceptTerms()
    );
  }

  onSubmit(): void {
    this.errorMessage.set('');

    if (!this.isFormValid) {
      this.errorMessage.set('Por favor completa todos los campos correctamente');
      return;
    }

    if (!this.passwordsMatch) {
      this.errorMessage.set('Las contraseñas no coinciden');
      return;
    }

    this.isLoading.set(true);

    this.http.post('http://localhost:8080/auth/registro', {
      dni: this.dni(),
      nombres: this.nombre(),
      apellidoPaterno: this.apellidoPaterno(),
      apellidoMaterno: this.apellidoMaterno(),
      username: this.username(),
      email: this.email(),
      telefono: this.telefono(),
      contrasena: this.password()
    }).subscribe({
      next: (response) => {
        console.log('✅ Registro exitoso:', response);
        alert('¡Registro exitoso! Ahora puedes iniciar sesión');
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('❌ Error al registrar:', error);
        this.errorMessage.set(error.error?.message || 'Error al registrar usuario');
        this.isLoading.set(false);
      }
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword.set(!this.showPassword());
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.set(!this.showConfirmPassword());
  }
}
