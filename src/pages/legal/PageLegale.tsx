// Emplacement d'une page légale. Le contenu sera rédigé avant la mise en production.
export function PageLegale({ titre }: { titre: string }) {
  return (
    <article>
      <h1 className="text-2xl font-semibold">{titre}</h1>
      <p className="mt-4 text-sm text-muted-foreground">Contenu en cours de rédaction.</p>
    </article>
  )
}
