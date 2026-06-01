/**
 * Layout de GaIA: overlay full-screen que superpone el AppLayout.
 * No hereda el padding/scroll del layout padre — GaIA tiene su propio scroller interno.
 */
export default function GaiaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#0f172a]">
      {children}
    </div>
  );
}
