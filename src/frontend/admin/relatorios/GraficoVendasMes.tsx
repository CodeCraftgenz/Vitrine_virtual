interface PropsGrafico {
  dados: { mes: string; total: number }[]
}

const NOMES_MES = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
]

function rotuloMes(chave: string): string {
  const [ano, mes] = chave.split('-')
  const idx = parseInt(mes, 10) - 1
  return `${NOMES_MES[idx]}/${ano.slice(-2)}`
}

export function GraficoVendasMes({ dados }: PropsGrafico) {
  const max = Math.max(1, ...dados.map((d) => d.total))

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-6 items-end gap-2 h-40">
        {dados.map((d) => {
          const altura = (d.total / max) * 100
          return (
            <div key={d.mes} className="flex h-full flex-col items-center justify-end gap-1.5">
              <span className="text-xs text-muted-foreground">{d.total}</span>
              <div
                className="w-full rounded-t-md bg-primary/80 transition hover:bg-primary"
                style={{ height: `${Math.max(altura, 2)}%` }}
              />
            </div>
          )
        })}
      </div>
      <div className="grid grid-cols-6 gap-2 text-center">
        {dados.map((d) => (
          <p key={d.mes} className="text-xs text-muted-foreground">
            {rotuloMes(d.mes)}
          </p>
        ))}
      </div>
    </div>
  )
}
