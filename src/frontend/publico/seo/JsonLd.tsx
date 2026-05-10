interface PropsJsonLd {
  data: Record<string, unknown>
}

/**
 * Injeta JSON-LD estruturado para crawlers (Google, etc).
 * Server Component — renderiza no HTML inicial.
 */
export function JsonLd({ data }: PropsJsonLd) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data, null, 0).replace(/</g, '\\u003c'),
      }}
    />
  )
}
