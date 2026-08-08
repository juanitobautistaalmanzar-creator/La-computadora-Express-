import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

type LocationContextType = {
  ciudad: string | null;
  departamento: string | null;
  esBogota: boolean;
  costoEnvio: number;
  cargando: boolean;
};

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [ciudad, setCiudad] = useState<string | null>(null);
  const [departamento, setDepartamento] = useState<string | null>(null);
  const [esBogota, setEsBogota] = useState<boolean>(true); // Por defecto asumimos Bogotá para no bloquear compras en caso de falla
  const [costoEnvio, setCostoEnvio] = useState<number>(0);
  const [cargando, setCargando] = useState<boolean>(true);

  useEffect(() => {
    async function detectarUbicacion() {
      // 1. Intentar cargar desde sessionStorage para no re-consultar la API en cada recarga
      const ubicacionGuardada = sessionStorage.getItem("ce_ubicacion");
      if (ubicacionGuardada) {
        try {
          const datos = JSON.parse(ubicacionGuardada);
          setCiudad(datos.ciudad);
          setDepartamento(datos.departamento);
          setEsBogota(datos.esBogota);
          setCostoEnvio(datos.esBogota ? 0 : 0); // Envíos solo en Bogotá, el costo es 0 (gratis).
          setCargando(false);
          return;
        } catch (e) {
          console.error("Error al leer la ubicación del sessionStorage:", e);
        }
      }

      // 2. Si no está guardado, consultar la API de Geo-IP
      try {
        const res = await fetch("https://ipapi.co/json/");
        if (!res.ok) throw new Error("Falla al conectar con el servicio de geolocalización");
        
        const data = await res.json();
        
        const cityStr = data.city || "";
        const regionStr = data.region || "";
        
        const cityLower = cityStr.toLowerCase();
        const regionLower = regionStr.toLowerCase();
        
        // Cobertura de Bogotá y municipios aledaños de Cundinamarca
        const detectadoBogota =
          cityLower.includes("bogota") ||
          cityLower.includes("bogotá") ||
          regionLower.includes("bogota") ||
          regionLower.includes("cundinamarca");

        const ubicacionDetectada = {
          ciudad: cityStr || "No identificada",
          departamento: regionStr || "No identificado",
          esBogota: detectadoBogota,
        };

        setCiudad(ubicacionDetectada.ciudad);
        setDepartamento(ubicacionDetectada.departamento);
        setEsBogota(ubicacionDetectada.esBogota);
        setCostoEnvio(0); // Costo es siempre 0 (el envío es solo a Bogotá, y es gratis en Bogotá).
        
        // Guardar en sessionStorage
        sessionStorage.setItem("ce_ubicacion", JSON.stringify(ubicacionDetectada));
      } catch (err) {
        console.warn("No se pudo detectar la ubicación por IP. Asumiendo Bogotá por defecto:", err);
        // Fallback seguro: Asumimos Bogotá para no interrumpir el flujo comercial del cliente
        setCiudad("Bogotá (Estimado)");
        setDepartamento("Cundinamarca");
        setEsBogota(true);
        setCostoEnvio(0);
      } finally {
        setCargando(false);
      }
    }

    detectarUbicacion();
  }, []);

  return (
    <LocationContext.Provider
      value={{
        ciudad,
        departamento,
        esBogota,
        costoEnvio,
        cargando,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error("useLocation debe ser usado dentro de un LocationProvider");
  }
  return context;
}
