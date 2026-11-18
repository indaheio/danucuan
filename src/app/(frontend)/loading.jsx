export default function Loading() {
  return (
    <div className="mx-auto max-w-danu animate-pulse px-5 py-16 md:px-8">
      <div className="h-4 w-40 rounded-full bg-danu-light-green" />
      <div className="mt-5 h-12 max-w-2xl rounded-2xl bg-danu-light-green" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div className="h-96 rounded-3xl bg-white" key={index} />
        ))}
      </div>
    </div>
  )
}
