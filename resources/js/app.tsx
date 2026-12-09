import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';
import { AppProviders } from '@/components/AppProviders';

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F53003',
    },
    withApp: (app) => <AppProviders>{app}</AppProviders>,
});

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}