export function MascotBubble({ children }) {
  return (
    <div className="relative z-10 mb-6 -rotate-3 self-center whitespace-nowrap rounded-full bg-white px-5 py-3 text-sm font-bold shadow-danu sm:text-base md:mb-8">
      {children}
      <span className="absolute -bottom-2 left-1/2 size-4 -translate-x-1/2 rotate-45 bg-white" />
    </div>
  )
}