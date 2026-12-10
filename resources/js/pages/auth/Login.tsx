import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PublicFlow } from '@/components/PublicFlow';

export default function Login() {
    return (
        <PublicFlow kind="login">
            <Head title="Connexion — Hawse" />
            <Card className="auth-panel"><CardContent>
                <h1>Bon retour.</h1>
                <p>Connectez-vous à votre espace Hawse.</p>
                <Form action="/login" method="post">
                    {({ errors, processing }) => (
                        <FieldGroup>
                            <Field><FieldLabel htmlFor="username">Nom d’utilisateur ou adresse e-mail</FieldLabel><Input id="username" name="username" autoComplete="username" required />{errors.username && <FieldError>{errors.username}</FieldError>}</Field>
                            <Field><FieldLabel htmlFor="password">Mot de passe</FieldLabel><Input id="password" name="password" type="password" autoComplete="current-password" required />{errors.password && <FieldError>{errors.password}</FieldError>}</Field>
                            <Field orientation="horizontal" className="auth-remember"><Checkbox id="remember" name="remember" value="true" /><FieldLabel htmlFor="remember">Se souvenir de moi</FieldLabel></Field>
                            <Button disabled={processing} type="submit">{processing ? 'Connexion…' : 'Se connecter'}</Button>
                        </FieldGroup>
                    )}
                </Form>
            </CardContent></Card>
        </PublicFlow>
    );
}
