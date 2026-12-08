import { Link } from '@inertiajs/react';
import { ArrowRight, Box, Check, LockKeyhole, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

type FlowKind = 'setup' | 'login' | 'verify' | 'invitation';
const journeys: Record<FlowKind, { eyebrow: string; heading: string; description: string; steps: string[]; current: number }> = {
    setup: { eyebrow: 'PREMIÈRE INSTALLATION', heading: 'Le registre commence par une identité de confiance.', description: 'Créez le compte administrateur qui définira les accès des utilisateurs et des clients Docker ou CI.', steps: ['Créer le compte principal', 'Vérifier l’adresse e-mail', 'Définir les accès au registre'], current: 0 },
    login: { eyebrow: 'ESPACE ADMINISTRATEUR', heading: 'Un point de contrôle pour votre registre.', description: 'Connectez-vous pour définir qui peut lire, publier et gérer les artefacts OCI.', steps: ['Identité utilisateur', 'Autorisation du client', 'Accès aux artefacts'], current: 0 },
    verify: { eyebrow: 'VÉRIFICATION DE L’ADRESSE', heading: 'Une adresse vérifiée protège les accès.', description: 'Avant d’administrer le registre, confirmez que vous contrôlez cette adresse e-mail.', steps: ['Compte créé', 'Confirmer l’adresse', 'Accéder à la console'], current: 1 },
    invitation: { eyebrow: 'INVITATION PERSONNELLE', heading: 'Un accès au registre vous a été accordé.', description: 'Terminez la création de votre compte pour rejoindre cette installation Hawse.', steps: ['Invitation reçue', 'Créer vos identifiants', 'Vérifier l’adresse'], current: 1 },
};

export function PublicFlow({ kind, children }: { kind: FlowKind; children: ReactNode }) {
    const journey = journeys[kind];
    return <main className={'public-flow public-flow-' + kind}>
        <header className="public-header"><Link className="public-brand" href="/"><span className="brand-mark"><span /><span /><span /></span>hawse<span className="brand-period">.</span></Link><Badge color="gray">Registry access layer</Badge></header>
        <div className="public-layout">
            <aside className="public-story"><div className="public-story-content"><p className="public-eyebrow"><span />{journey.eyebrow}</p><h2>{journey.heading}</h2><p className="public-story-description">{journey.description}</p>
                <div className="journey-map" aria-label="Étapes du parcours">{journey.steps.map((step, index) => <div key={step} className={'journey-step ' + (index < journey.current ? 'is-complete' : '') + ' ' + (index === journey.current ? 'is-current' : '')}><span className="journey-step-icon">{index < journey.current ? <Check size={14} /> : index === 0 && kind === 'login' ? <LockKeyhole size={14} /> : index === journey.steps.length - 1 ? <Box size={14} /> : <ShieldCheck size={14} />}</span><span>{step}</span>{index < journey.steps.length - 1 && <span className="journey-connector" />}</div>)}</div>
                <div className="public-registry-art" aria-hidden="true"><div className="registry-art-orbit orbit-a" /><div className="registry-art-orbit orbit-b" /><span className="registry-art-client"><LockKeyhole size={18} /><small>CLIENT DOCKER</small></span><span className="registry-art-core"><ShieldCheck size={25} /></span><span className="registry-art-registry"><Box size={18} /><small>REGISTRY V3</small></span><ArrowRight className="registry-art-arrow" size={20} /></div>
            </div><footer className="public-story-footer">Hawse <span>·</span> Le contrôle d’abord. La clarté ensuite.</footer></aside>
            <section className="public-form-side"><Card className="public-form-card">{children}</Card><p className="public-form-note"><ShieldCheck size={14} /> Vos identifiants servent à autoriser les accès au registre.</p></section>
        </div>
    </main>;
}
