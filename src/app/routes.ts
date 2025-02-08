// src/app/routes.ts
export const routes = {
    // Public routes
    home: '/',
    login: '/login',
    register: '/register',

    // Protected routes
    dashboard: '/dashboard',
    goals: '/goals',
    goal: (id: string) => `/goals/${id}`,

    // Error routes
    notFound: '/404'
} as const