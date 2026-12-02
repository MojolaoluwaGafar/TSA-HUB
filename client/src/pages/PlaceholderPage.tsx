interface PlaceholderPageProps {
  title: string;
  description: string;
}

/** Temporary screen for tabs whose feature has not been built yet. */
export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className="rounded-xl border bg-card p-5 text-muted-foreground">{description}</div>
    </section>
  );
}
