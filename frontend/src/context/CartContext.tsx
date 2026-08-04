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

  // Limpiar el carrito en memoria si el usuario cierra sesión
  useEffect(() => {
    if (!usuario) {
      setCarrito([]);
      setIsCartOpen(false);
    }
  }, [usuario]);

  // Cargar el carrito específico del usuario al iniciar sesión o cambiar de usuario
  useEffect(() => {
    if (!usuario) return;
    const carritoGuardado = localStorage.getItem(`ce_carrito_${usuario.id}`);
    if (carritoGuardado) {
      try {
        setCarrito(JSON.parse(carritoGuardado));
      } catch (err) {
        console.error("Error al restaurar el carrito:", err);
      }
    } else {
      setCarrito([]);
    }
  }, [usuario]);

  // Guardar en localStorage cuando cambie el carrito (específico para el usuario activo)
  const guardarCarrito = (nuevoCarrito: CartItem[]) => {
    setCarrito(nuevoCarrito);
    if (usuario) {
      localStorage.setItem(`ce_carrito_${usuario.id}`, JSON.stringify(nuevoCarrito));
    }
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
