import { Form, Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PublicFlow } from '@/components/PublicFlow';

export default function LoginCode({ token, email }: { token: string; email: string }) {
    return (
        <PublicFlow kind="login">
            <Head title="Code de connexion — Hawse" />
            <Card className="auth-panel"><CardContent>
                <h1>Confirmez votre connexion.</h1>
                <p>Entrez le code à usage unique envoyé à {email}. Il expire dans 10 minutes.</p>
                <Form action={`/login/code/${token}`} method="post">
                    {({ errors, processing }) => (
                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor="code">Code e-mail</FieldLabel>
                                <Input id="code" name="code" autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} maxLength={16} required />
                                {errors.code && <FieldError>{errors.code}</FieldError>}
                            </Field>
                            <Button disabled={processing} type="submit">{processing ? 'Vérification…' : 'Vérifier et se connecter'}</Button>
                        </FieldGroup>
                    )}
                </Form>
                <p className="mt-4 text-sm"><Link href="/login">Recommencer la connexion</Link></p>
            </CardContent></Card>
        </PublicFlow>
    );
}
