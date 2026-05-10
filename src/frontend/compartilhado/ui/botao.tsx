import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const variantesBotao = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variante: {
        padrao: 'bg-primary text-primary-foreground shadow-soft hover:bg-primary/90',
        destrutivo: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        contorno:
          'border border-border bg-card text-foreground hover:bg-muted hover:text-foreground',
        secundario:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        fantasma: 'hover:bg-muted hover:text-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      tamanho: {
        padrao: 'h-10 px-5 py-2',
        sm: 'h-9 rounded-md px-3 text-xs',
        lg: 'h-12 rounded-md px-8 text-base',
        icone: 'h-10 w-10',
      },
    },
    defaultVariants: { variante: 'padrao', tamanho: 'padrao' },
  },
)

export interface PropsBotao
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof variantesBotao> {
  asChild?: boolean
}

export const Botao = React.forwardRef<HTMLButtonElement, PropsBotao>(
  ({ className, variante, tamanho, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        ref={ref}
        className={cn(variantesBotao({ variante, tamanho }), className)}
        {...props}
      />
    )
  },
)
Botao.displayName = 'Botao'

export { variantesBotao }
