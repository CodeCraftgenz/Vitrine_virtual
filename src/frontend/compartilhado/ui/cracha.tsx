import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const variantesCracha = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variante: {
        padrao: 'border-transparent bg-primary text-primary-foreground',
        secundario:
          'border-transparent bg-secondary text-secondary-foreground',
        sucesso: 'border-transparent bg-success/15 text-success',
        accent: 'border-transparent bg-accent/15 text-accent',
        destrutivo:
          'border-transparent bg-destructive/15 text-destructive',
        contorno: 'border-border text-foreground',
        suave: 'border-transparent bg-muted text-muted-foreground',
      },
    },
    defaultVariants: { variante: 'padrao' },
  },
)

export interface PropsCracha
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof variantesCracha> {}

export function Cracha({ className, variante, ...props }: PropsCracha) {
  return (
    <div
      className={cn(variantesCracha({ variante }), className)}
      {...props}
    />
  )
}

export { variantesCracha }
