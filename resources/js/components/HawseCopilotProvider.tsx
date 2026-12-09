import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

type HawseCopilotContextValue = {
    open: boolean;
    setOpen: (open: boolean) => void;
    toggle: () => void;
};

const HawseCopilotContext = createContext<HawseCopilotContextValue | null>(null);

/** État du copilote au niveau app : l’ouverture survit aux navigations Inertia (le panneau est rendu dans AppShell). */
export function HawseCopilotProvider({ children }: { children: ReactNode }) {
    const [open, setOpen] = useState(false);
    const toggle = useCallback(() => setOpen((value) => !value), []);

    const value = useMemo(
        () => ({ open, setOpen, toggle }),
        [open, toggle],
    );

    return (
        <HawseCopilotContext.Provider value={value}>{children}</HawseCopilotContext.Provider>
    );
}

export function useHawseCopilot(): HawseCopilotContextValue {
    const context = useContext(HawseCopilotContext);
    if (!context) {
        throw new Error('useHawseCopilot must be used within HawseCopilotProvider');
    }
    return context;
}