import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class Login {
  dni = signal('');
  contrasena = signal('');
  showPassword = signal(false);
  isLoading = signal(false);
  errorMessage = signal('');

  constructor(private router: Router, private http: HttpClient) {}

  togglePasswordVisibility() {
    this.showPassword.set(!this.showPassword());
  }

  get isFormValid(): boolean {
    return this.dni().trim() !== '' && this.contrasena().trim() !== '';
  }

  onSubmit(): void {
    this.errorMessage.set('');

    if (!this.isFormValid) {
      this.errorMessage.set('Por favor completa todos los campos');
      return;
    }

    this.isLoading.set(true);

    this.http.post<any>('http://localhost:8080/auth/login', {
      dni: this.dni(),
      contrasena: this.contrasena()
    }).subscribe({
      next: (response) => {
        console.log('✅ Login exitoso:', response);

        localStorage.setItem('token', response.token);

        this.router.navigate(['/productos']);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('❌ Error en login:', error);
        this.errorMessage.set(error.error?.message || 'Usuario o contraseña incorrectos');
        this.isLoading.set(false);
      }
    });
  }
}
