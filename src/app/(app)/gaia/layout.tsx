/**
 * Layout de GaIA: vista independiente a pantalla completa, como abrir un chat
 * en una red social. Cubre por completo el chrome de la app (sidebar, header y
 * bottom nav) — no es una pantalla dentro de otra.
 *
 * - `z-50` queda por encima del BottomNav (`z-30`) y del overlay del sidebar.
 * - `h-dvh` (dynamic viewport) hace que el contenedor se encoja cuando sube el
 *   teclado en mobile, manteniendo el header arriba y el input sobre el teclado.
 * - Fondo claro: el chat NO es una modal ni debe aparentarlo.
 */
export default function GaiaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-x-0 top-0 z-50 flex h-dvh flex-col bg-white">
      {children}
    </div>
  );
}
