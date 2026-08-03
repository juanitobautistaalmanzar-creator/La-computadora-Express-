import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

export type UserSession = {
  id: string;
  nombre: string;
  email: string;
  rol: "admin" | "cliente";
};

type AuthContextType = {
  token: string | null;
  usuario: UserSession | null;
  cargando: boolean;
  iniciarSesion: (token: string, usuario: UserSession) => void;
  cerrarSesion: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<UserSession | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Cargar sesión guardada en localStorage al montar
    const tokenGuardado = localStorage.getItem("ce_token");
    const usuarioGuardado = localStorage.getItem("ce_usuario");

    if (tokenGuardado && usuarioGuardado) {
      try {
        setToken(tokenGuardado);
        setUsuario(JSON.parse(usuarioGuardado));
      } catch (err) {
        console.error("Error al restaurar la sesión:", err);
        localStorage.removeItem("ce_token");
        localStorage.removeItem("ce_usuario");
      }
    }
    setCargando(false);
  }, []);

  const iniciarSesion = (nuevoToken: string, datosUsuario: UserSession) => {
    setToken(nuevoToken);
    setUsuario(datosUsuario);
    localStorage.setItem("ce_token", nuevoToken);
    localStorage.setItem("ce_usuario", JSON.stringify(datosUsuario));
  };

  const cerrarSesion = () => {
    setToken(null);
    setUsuario(null);
    localStorage.removeItem("ce_token");
    localStorage.removeItem("ce_usuario");
  };

  return (
    <AuthContext.Provider value={{ token, usuario, cargando, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
}
