import { Form, Head, usePage } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Banner, BannerDescription, BannerTitle } from '@/components/ui/banner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PublicFlow } from '@/components/PublicFlow';

export default function VerifyEmail({ email }: { email: string }) {
    const { status } = usePage<{ status?: string }>().props;
    return (
        <PublicFlow kind="verify">
            <Head title="Vérifier votre adresse — Hawse" />
            <Card className="auth-panel"><CardContent>
                <Badge color="cyan">Étape de sécurité</Badge>
                <h1>Vérifiez votre adresse.</h1>
                <p>Un lien de confirmation a été envoyé à <strong>{email}</strong>. Ouvrez-le pour activer le compte administrateur.</p>
                {status && <Banner status="success"><BannerTitle>Adresse vérifiée</BannerTitle><BannerDescription>{status}</BannerDescription></Banner>}
                <Form action="/verify-email" method="post">{({ processing }) => <Button disabled={processing} type="submit">{processing ? 'Envoi…' : 'Renvoyer le lien'}</Button>}</Form>
                <Form action="/logout" method="post">{({ processing }) => <Button disabled={processing} type="submit" variant="secondary">{processing ? 'Déconnexion…' : 'Se déconnecter'}</Button>}</Form>
            </CardContent></Card>
        </PublicFlow>
    );
}
