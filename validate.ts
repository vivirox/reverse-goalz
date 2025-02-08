// src/lib/env.ts
export const env = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
    NODE_ENV: process.env.NODE_ENV ?? 'development',
} as const

// Validate environment variables
Object.entries(env).forEach(([key, value]) => {
    if (!value) {
        throw new Error(`Missing environment variable: ${key}`)
    }
})

// Type for environment
export type Env = typeof env