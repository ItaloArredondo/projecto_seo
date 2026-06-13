export function PageHeader({
  title,
  subtitle,
}: {
  title: string
  subtitle: string
}) {
  return (
    <div className="mb-6">
      <h1 className="text-pretty text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
        {title}
      </h1>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
    </div>
  )
}
