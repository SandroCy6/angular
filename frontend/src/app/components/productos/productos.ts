import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CarritoService, ItemCarrito } from '../../services/carrito.service';

interface Producto {
  id?: number;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  activo?: boolean;
}

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.html',
  styleUrls: ['./productos.scss']
})
export class Productos {
  private carritoService = inject(CarritoService);
  private http = inject(HttpClient);

  productos = signal<Producto[]>([]);
  searchTerm = signal('');
  isLoading = signal(false);
  editingId = signal<number | null>(null);
  errorMessage = signal('');

  nuevoProducto: Producto = {
    nombre: '',
    descripcion: '',
    precio: 0,
    stock: 0,
    activo: true
  };

  ngOnInit() {
    this.cargarProductos();
  }

  cargarProductos() {
    this.isLoading.set(true);
    this.http.get<Producto[]>('http://localhost:8080/productos').subscribe({
      next: (res) => {
        this.productos.set(res);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar productos:', err);
        this.errorMessage.set('No se pudieron cargar los productos.');
        this.isLoading.set(false);
      }
    });
  }

  get productosFiltrados(): Producto[] {
    const search = this.searchTerm().toLowerCase();
    return this.productos().filter(p =>
      p.nombre.toLowerCase().includes(search) ||
      p.descripcion.toLowerCase().includes(search)
    );
  }

  crearProducto() {
    this.http.post<Producto>('http://localhost:8080/productos', this.nuevoProducto).subscribe({
      next: (res) => {
        this.productos.set([...this.productos(), res]);
        this.resetForm();
      },
      error: (err) => {
        alert(err.error?.message || 'Error al crear producto');
      }
    });
  }

  editarProducto(p: Producto) {
    this.editingId.set(p.id!);
    this.nuevoProducto = { ...p };
  }

  actualizarProducto() {
    this.http.put<Producto>(`http://localhost:8080/productos/${this.nuevoProducto.id}`, this.nuevoProducto).subscribe({
      next: (res) => {
        this.productos.set(this.productos().map(p =>
          p.id === res.id ? res : p
        ));
        this.cancelarEdicion();
      },
      error: (err) => {
        alert(err.error?.message || 'Error al actualizar producto');
      }
    });
  }

  eliminarProducto(id: number) {
    if (!confirm('¿Eliminar este producto?')) return;

    this.http.delete(`http://localhost:8080/productos/${id}`).subscribe({
      next: () => {
        this.productos.set(this.productos().filter(p => p.id !== id));
      },
      error: () => {
        alert('Error al eliminar producto');
      }
    });
  }

  cancelarEdicion() {
    this.editingId.set(null);
    this.resetForm();
  }

  resetForm() {
    this.nuevoProducto = {
      nombre: '',
      descripcion: '',
      precio: 0,
      stock: 0,
      activo: true
    };
  }

  agregarAlCarrito(producto: Producto) {
    if (producto.stock === 0) {
      alert('Este producto está agotado.');
      return;
    }

    const item: ItemCarrito = {
      id: producto.id!,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: 1
    };

    this.carritoService.agregar(item);
  }
}
