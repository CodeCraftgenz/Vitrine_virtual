import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      papel: 'admin' | 'operador'
    }
  }

  interface User {
    id: string
    email: string
    name?: string | null
    papel: 'admin' | 'operador'
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    papel?: 'admin' | 'operador'
    nome?: string
  }
}
