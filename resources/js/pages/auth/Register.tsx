import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PublicFlow } from '@/components/PublicFlow';

export default function Register() {
    return (
        <PublicFlow kind="setup">
            <Head title="Configurer Hawse" />
            <Card className="auth-panel"><CardContent>
                <h1>Bienvenue sur Hawse.</h1>
                <p>Créez le premier compte administrateur de cette installation.</p>
                <Form action="/setup" method="post">
                    {({ errors, processing }) => (
                        <FieldGroup>
                            <Field><FieldLabel htmlFor="name">Nom</FieldLabel><Input id="name" name="name" autoComplete="name" required />{errors.name && <FieldError>{errors.name}</FieldError>}</Field>
                            <Field><FieldLabel htmlFor="email">Adresse e-mail</FieldLabel><Input id="email" name="email" type="email" autoComplete="email" required />{errors.email && <FieldError>{errors.email}</FieldError>}</Field>
                            <Field><FieldLabel htmlFor="password">Mot de passe</FieldLabel><Input id="password" name="password" type="password" autoComplete="new-password" required />{errors.password && <FieldError>{errors.password}</FieldError>}</Field>
                            <Field><FieldLabel htmlFor="password_confirmation">Confirmer le mot de passe</FieldLabel><Input id="password_confirmation" name="password_confirmation" type="password" autoComplete="new-password" required /></Field>
                            <Button disabled={processing} type="submit">{processing ? 'Création…' : 'Créer le compte administrateur'}</Button>
                        </FieldGroup>
                    )}
                </Form>
            </CardContent></Card>
        </PublicFlow>
    );
}
