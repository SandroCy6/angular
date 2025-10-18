import { Component, signal } from '@angular/core';
import { CarritoService } from '../../services/carrito.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss'],
})
export class NavbarComponent {
  isCartOpen = signal(false);
  dni = signal('');
  clienteNombres = signal('');
  clienteApellidoPaterno = signal('');
  clienteApellidoMaterno = signal('');
  isLoadingDni = signal(false);
  dniError = signal<string | null>(null);

  constructor(public carritoService: CarritoService, private http: HttpClient) {}

  toggleCart() {
    this.isCartOpen.set(!this.isCartOpen());
  }

  closeCart() {
    this.isCartOpen.set(false);
  }

  cartItems() {
    return this.carritoService.items();
  }

  cartTotal() {
    return this.carritoService.total();
  }

  totalItems() {
    return this.carritoService.totalItems();
  }

  eliminarProducto(id: number) {
    this.carritoService.eliminar(id);
  }

  limpiarCarrito() {
    this.carritoService.limpiar();
  }
  onDniChange(value: string) {
    this.dni.set(value);
    this.dniError.set(null);
    this.clienteNombres.set('');
    this.clienteApellidoPaterno.set('');
    this.clienteApellidoMaterno.set('');

    const dniValue = value.trim();

    if (dniValue.length === 8) {
      this.isLoadingDni.set(true);
      // Usamos la misma URL que en el registro.ts
      this.http.get<any>(`http://localhost:8080/auth/validar-dni?dni=${dniValue}`).subscribe({
        next: (data) => {
          if (data && data.nombres) {
            // Asumimos que data.nombres existe si el DNI es válido
            this.clienteNombres.set(data.nombres || '');
            this.clienteApellidoPaterno.set(data.apellidoPaterno || '');
            this.clienteApellidoMaterno.set(data.apellidoMaterno || '');
          } else {
            this.dniError.set('DNI no encontrado o inválido.');
          }
          this.isLoadingDni.set(false);
        },
        error: (err) => {
          console.error('Error al consultar DNI:', err);
          this.dniError.set('Error de conexión al servicio RENIEC.');
          this.isLoadingDni.set(false);
        },
      });
    }
  }
  get canGenerateInvoice(): boolean {
    // Solo permitir si el carrito no está vacío Y el DNI está completo y no hay error
    return (
      this.cartItems().length > 0 &&
      this.dni().trim().length === 8 &&
      !this.isLoadingDni() &&
      !this.dniError()
    );
  }
  generateInvoice() {
    if (!this.canGenerateInvoice) {
      alert('Por favor, ingresa un DNI válido y asegúrate de tener productos en el carrito.');
      return;
    }

    const boletaData = {
      fecha: new Date().toISOString(),
      cliente: {
        dni: this.dni(),
        nombres: this.clienteNombres(),
        apellidoPaterno: this.clienteApellidoPaterno(),
        apellidoMaterno: this.clienteApellidoMaterno(),
      },
      productos: this.cartItems().map(item => ({
        id: item.id,
        nombre: item.nombre,
        cantidad: item.cantidad,
        precioUnitario: item.precio,
        subtotal: item.cantidad * item.precio
      })),
      total: this.cartTotal()
    };

    // Muestra el JSON de la boleta en la consola
    console.log('✅ BOLETA GENERADA (JSON):', boletaData);

   

    alert(`¡Boleta generada para DNI: ${boletaData.cliente.dni} a nombre de ${boletaData.cliente.nombres} ${boletaData.cliente.apellidoPaterno}! Revisa la consola para el JSON.`);

    this.limpiarCarrito();
    this.closeCart();
  }
}
