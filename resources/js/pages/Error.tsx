import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowUpRight, Box, CircleAlert, ShieldX, WifiOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Banner, BannerDescription, BannerTitle } from '@/components/ui/banner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface Props { error: { status: number; message: string } }

export default function Error({ error }: Props) {
    const unavailable = error.status === 503 || error.status === 502;
    const denied = error.status === 403;
    const title = unavailable ? 'Le registre ne répond pas.' : denied ? 'Cet accès vous est refusé.' : error.status === 404 ? 'Cette page est introuvable.' : 'La page n’a pas pu s’ouvrir.';
    const Icon = unavailable ? WifiOff : denied ? ShieldX : error.status === 404 ? Box : CircleAlert;
    const status = unavailable ? 'warning' : denied ? 'error' : 'default';
    return <main className="error-page">
        <Head title={error.status + ' — Hawse'} />
        <Link className="error-brand" href="/"><span className="brand-mark"><span /><span /><span /></span>hawse<span className="brand-period">.</span></Link>
        <Card className="error-card"><CardContent>
            <Badge color={denied ? 'red' : unavailable ? 'amber' : 'gray'}>Erreur {error.status}</Badge>
            <div className="error-icon"><Icon size={23} /></div>
            <h1>{title}</h1>
            <Banner status={status as 'warning' | 'error' | 'default'}><BannerTitle>Détail</BannerTitle><BannerDescription>{error.message}</BannerDescription></Banner>
            <div className="error-actions">
                <Button render={<Link href="/account" />} leadingIcon={ArrowLeft}>Retour à la console</Button>
                {!denied && !unavailable && <Button variant="secondary" render={<Link href="/repositories" />} trailingIcon={ArrowUpRight}>Explorer le catalogue</Button>}
                {unavailable && <Button variant="secondary" render={<a href={window.location.href} />} trailingIcon={ArrowUpRight}>Réessayer</Button>}
            </div>
            {denied && <p className="error-footnote">Demandez à un administrateur de vérifier les permissions associées à votre compte.</p>}
        </CardContent></Card>
        <footer className="error-footer">Hawse <span>·</span> Couche d’accès pour votre registre OCI</footer>
    </main>;
}
