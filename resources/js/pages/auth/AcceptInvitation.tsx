import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PublicFlow } from '@/components/PublicFlow';

export default function AcceptInvitation({ token, email }: { token: string; email: string }) {
    return (
        <PublicFlow kind="invitation">
            <Head title="Accepter l’invitation — Hawse" />
            <Card className="auth-panel"><CardContent>
                <h1>Bienvenue sur Hawse</h1>
                <p>Créez votre compte pour {email}.</p>
                <Form action={'/invitations/' + token} method="post">
                    {({ errors, processing }) => (
                        <FieldGroup>
                            <Field><FieldLabel htmlFor="name">Nom</FieldLabel><Input id="name" name="name" autoComplete="name" required />{errors.name && <FieldError>{errors.name}</FieldError>}</Field>
                            <Field><FieldLabel htmlFor="password">Mot de passe</FieldLabel><Input id="password" name="password" type="password" autoComplete="new-password" required />{errors.password && <FieldError>{errors.password}</FieldError>}</Field>
                            <Field><FieldLabel htmlFor="password_confirmation">Confirmer le mot de passe</FieldLabel><Input id="password_confirmation" name="password_confirmation" type="password" autoComplete="new-password" required /></Field>
                            <Button type="submit" disabled={processing}>{processing ? 'Création…' : 'Créer mon compte'}</Button>
                        </FieldGroup>
                    )}
                </Form>
            </CardContent></Card>
        </PublicFlow>
    );
}
