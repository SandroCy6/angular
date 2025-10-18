import { Injectable, signal } from '@angular/core';

export interface ItemCarrito {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
}

@Injectable({ providedIn: 'root' })
export class CarritoService {
  private _items = signal<ItemCarrito[]>([]);

  get items() {
    return this._items.asReadonly();
  }

  agregar(item: ItemCarrito) {
    const actual = this._items();
    const existente = actual.find(p => p.id === item.id);

    if (existente) {
      existente.cantidad += item.cantidad;
      this._items.set([...actual]);
    } else {
      this._items.set([...actual, item]);
    }
  }

  eliminar(id: number) {
    this._items.set(this._items().filter(p => p.id !== id));
  }

  limpiar() {
    this._items.set([]);
  }

  total() {
    return this._items().reduce((acc, p) => acc + p.precio * p.cantidad, 0);
  }

  totalItems() {
    return this._items().reduce((acc, p) => acc + p.cantidad, 0);
  }
}
