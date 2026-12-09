import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChatMessage } from '@/components/ui/chat-message';
import { InputMessage } from '@/components/ui/input-message';
import {
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
} from '@/components/ui/message-scroller';
import { spring } from '@/lib/springs';
import { cn } from '@/lib/utils';

/** Largeur ouverte du panneau (~400px). */
const COPILOT_WIDTH = '25rem';
const SUGGESTIONS = [
    'Qui peut publier dans le registre ?',
    'Où trouver les modèles disponibles ?',
    'Comment tester une règle d’accès ?',
];

export function HawseCopilotPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const [draft, setDraft] = useState('');

    return (
        <AnimatePresence initial={false}>
            {open ? (
                <motion.aside
                    key="hawse-copilot"
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: COPILOT_WIDTH, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={spring.slow}
                    className={cn(
                        'hawse-copilot-panel flex shrink-0 flex-col overflow-hidden border-l border-border bg-background',
                    )}
                    aria-label="Copilote Hawse"
                >
                    <header className="hawse-copilot-header">
                        <div className="hawse-copilot-header-title">
                            <span className="hawse-copilot-header-icon" aria-hidden><Sparkles size={18} /></span>
                            <div>
                                <strong>Copilote Hawse</strong>
                                <p>Une question sur vos accès ou vos artefacts ?</p>
                            </div>
                        </div>
                        <div className="hawse-copilot-header-actions">
                            <Badge color="cyan" size="compact">Aperçu</Badge>
                            <Button type="button" variant="ghost" size="icon" onClick={() => onOpenChange(false)} aria-label="Fermer le copilote"><X size={16} strokeWidth={1.5} /></Button>
                        </div>
                    </header>
                    <div className="flex min-h-0 flex-1 flex-col">
                        <MessageScroller label="Conversation avec le copilote" className="min-h-0 flex-1 px-3 pt-3">
                            <MessageScrollerContent className="gap-4 px-1 pb-3">
                                <MessageScrollerItem>
                                    <ChatMessage from="assistant">
                                        Je suis le copilote Hawse (aperçu). Posez une question sur les accès au registre ou sur vos artefacts — la connexion au registre arrive dans une prochaine version.
                                    </ChatMessage>
                                </MessageScrollerItem>
                            </MessageScrollerContent>
                            <MessageScrollerButton />
                        </MessageScroller>
                        <div className="hawse-copilot-composer">
                            <InputMessage
                                value={draft}
                                onValueChange={setDraft}
                                disabled
                                placeholder="Le copilote sera bientôt disponible"
                                suggestions={SUGGESTIONS}
                                sendLabel="Envoyer au copilote"
                            />
                        </div>
                    </div>
                </motion.aside>
            ) : null}
        </AnimatePresence>
    );
}