import { Agentation } from 'agentation';
import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { HawseCopilotProvider } from '@/components/HawseCopilotProvider';
import { ShapeProvider } from '@/lib/shape-context';

/** MCP sync: run `npx -y agentation-mcp server` (default http://localhost:4747) while annotating in dev. */
const AGENTATION_ENDPOINT = import.meta.env.VITE_AGENTATION_ENDPOINT as string | undefined;

export function AppProviders({ children }: { children: ReactNode }) {
    return (
        <MotionConfig reducedMotion="user">
            <ShapeProvider defaultShape="rounded">
                <HawseCopilotProvider>
                {children}
                </HawseCopilotProvider>
                {import.meta.env.DEV && (
                    <Agentation
                        appName="Hawse"
                        endpoint={AGENTATION_ENDPOINT}
                        copyToClipboard
                        enableKeyboardShortcuts
                    />
                )}
            </ShapeProvider>
        </MotionConfig>
    );
}