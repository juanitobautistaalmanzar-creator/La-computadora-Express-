import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useAuth } from "./AuthContext";

export type CartItem = {
  _id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  imagen?: string;
  cantidad: number;
};

type CartContextType = {
  carrito: CartItem[];
  agregarProducto: (producto: {
    _id: string;
    nombre: string;
    descripcion: string;
    precio: number;
    categoria: string;
    imagen?: string;
  }) => void;
  eliminarProducto: (id: string) => void;
  actualizarCantidad: (id: string, cantidad: number) => void;
  vaciarCarrito: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  totalItems: number;
  totalPrecio: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();
  const [carrito, setCarrito] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Limpiar el carrito si el usuario no ha iniciado sesión o cierra sesión
  useEffect(() => {
    if (!usuario) {
      setCarrito([]);
      localStorage.removeItem("ce_carrito");
      setIsCartOpen(false);
    }
  }, [usuario]);

  // Cargar el carrito guardado en localStorage al iniciar
  useEffect(() => {
    if (!usuario) return;
    const carritoGuardado = localStorage.getItem("ce_carrito");
    if (carritoGuardado) {
      try {
        setCarrito(JSON.parse(carritoGuardado));
      } catch (err) {
        console.error("Error al restaurar el carrito:", err);
        localStorage.removeItem("ce_carrito");
      }
    }
  }, [usuario]);

  // Guardar en localStorage cuando cambie el carrito
  const guardarCarrito = (nuevoCarrito: CartItem[]) => {
    setCarrito(nuevoCarrito);
    localStorage.setItem("ce_carrito", JSON.stringify(nuevoCarrito));
  };

  const agregarProducto = (producto: {
    _id: string;
    nombre: string;
    descripcion: string;
    precio: number;
    categoria: string;
    imagen?: string;
  }) => {
    const existe = carrito.find((item) => item._id === producto._id);
    let nuevoCarrito: CartItem[];

    if (existe) {
      nuevoCarrito = carrito.map((item) =>
        item._id === producto._id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      );
    } else {
      nuevoCarrito = [...carrito, { ...producto, cantidad: 1 }];
    }

    guardarCarrito(nuevoCarrito);
    setIsCartOpen(true); // Abrir el carrito automáticamente al agregar un producto
  };

  const eliminarProducto = (id: string) => {
    const nuevoCarrito = carrito.filter((item) => item._id !== id);
    guardarCarrito(nuevoCarrito);
  };

  const actualizarCantidad = (id: string, cantidad: number) => {
    if (cantidad < 1) return;
    const nuevoCarrito = carrito.map((item) =>
      item._id === id ? { ...item, cantidad } : item
    );
    guardarCarrito(nuevoCarrito);
  };

  const vaciarCarrito = () => {
    guardarCarrito([]);
  };

  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalPrecio = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  return (
    <CartContext.Provider
      value={{
        carrito,
        agregarProducto,
        eliminarProducto,
        actualizarCantidad,
        vaciarCarrito,
        isCartOpen,
        setIsCartOpen,
        totalItems,
        totalPrecio,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart debe ser usado dentro de un CartProvider");
  }
  return context;
}
