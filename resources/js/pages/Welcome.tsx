import { Head, Link } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUpRight,
    Box,
    Check,
    Fingerprint,
    Layers3,
    LockKeyhole,
    Search,
    ShieldCheck,
} from 'lucide-react';

export default function Welcome({ authenticated }: { authenticated: boolean }) {
    return (
        <>
            <Head title="Hawse — Votre registre, sous contrôle">
                <meta
                    name="description"
                    content="Hawse construit une couche d’accès et d’exploration pour les registres d’artefacts OCI."
                />
            </Head>
            <main className="landing">
                <header className="landing-header wrap">
                    <a className="brand" href="#top" aria-label="Hawse, accueil">
                        <span className="brand-mark">
                            <span />
                            <span />
                            <span />
                        </span>{' '}
                        hawse<span className="brand-period">.</span>
                    </a>
                    <nav aria-label="Navigation principale">
                        <a href="#vision">La vision</a>
                        <a href="#capabilities">Le produit</a>
                        <Link href={authenticated ? '/account' : '/login'}>
                            {authenticated ? 'Accéder à mon espace' : 'Connexion'}
                        </Link>
                    </nav>
                    <span className="status">
                        <span /> En construction
                    </span>
                </header>

                <section className="hero wrap" id="top">
                    <div className="hero-copy">
                        <div className="release-note">
                            <span className="release-dot" /> POUR VOTRE INFRASTRUCTURE OCI
                        </div>
                        <h1>
                            Votre registre.
                            <br />
                            <em>Vos règles.</em>
                        </h1>
                        <p>
                            Une couche d’accès pensée pour vos registres, et un endroit plus clair pour explorer ce
                            qu’ils contiennent.
                        </p>
                        <div className="hero-actions">
                            <a className="primary-action" href="#vision">
                                Découvrir la vision <ArrowDown size={16} />
                            </a>
                            <span>
                                En cours de développement <span className="action-line" />
                            </span>
                        </div>
                    </div>
                    <div className="hero-visual" aria-label="Illustration du contrôle d’accès au registre">
                        <div className="visual-top">
                            <span>HAWSE / ACCESS LAYER</span>
                            <span className="visual-lights">
                                <i />
                                <i />
                                <i />
                            </span>
                        </div>
                        <div className="visual-body">
                            <div className="orbit orbit-outer" />
                            <div className="orbit orbit-inner" />
                            <div className="visual-cross cross-a">+</div>
                            <div className="visual-cross cross-b">+</div>
                            <div className="registry-core">
                                <span className="core-inner">
                                    <Layers3 size={36} strokeWidth={1.25} />
                                </span>
                            </div>
                            <div className="floating-chip chip-user">
                                <span className="chip-icon">
                                    <Fingerprint size={18} />
                                </span>
                                <span>
                                    <small>IDENTITÉ</small>
                                    <strong>Accès vérifié</strong>
                                </span>
                                <Check size={15} className="chip-check" />
                            </div>
                            <div className="floating-chip chip-registry">
                                <span className="chip-icon blue">
                                    <Box size={18} />
                                </span>
                                <span>
                                    <small>REGISTRE</small>
                                    <strong>Vos artefacts</strong>
                                </span>
                                <ArrowUpRight size={15} />
                            </div>
                            <span className="visual-index">ACCESS / OCI</span>
                            <span className="visual-caption">
                                Une couche de confiance
                                <br />
                                pour votre registre.
                            </span>
                        </div>
                    </div>
                </section>

                <div className="signal-bar">
                    <div className="wrap signal-inner">
                        <span>CONÇU POUR LES REGISTRES OCI</span>
                        <span>
                            IMAGES <i>✳</i> MODÈLES <i>✳</i> ARTEFACTS
                        </span>
                        <span>V2 / V3</span>
                    </div>
                </div>

                <section className="vision wrap" id="vision">
                    <div className="section-intro">
                        <h2>
                            Le contrôle d’abord.
                            <br />
                            <span>La clarté ensuite.</span>
                        </h2>
                        <p>
                            Votre registre est au cœur de votre infrastructure. Hawse est imaginé pour vous donner la
                            maîtrise de ses accès et une vue simple de son contenu.
                        </p>
                    </div>
                    <div className="feature-grid" id="capabilities">
                        <article className="feature-card feature-access">
                            <div className="card-heading">
                                <span className="feature-icon">
                                    <ShieldCheck size={20} />
                                </span>
                                <span>01 / ACCÈS</span>
                            </div>
                            <div className="access-illustration" aria-hidden="true">
                                <div className="access-row">
                                    <span className="avatar">M</span>
                                    <span>
                                        Équipe plateforme<small>Identité</small>
                                    </span>
                                    <span className="access-permission">
                                        <Check size={13} /> Autorisé
                                    </span>
                                </div>
                                <div className="access-row">
                                    <span className="avatar machine">
                                        <LockKeyhole size={15} />
                                    </span>
                                    <span>
                                        Pipeline CI<small>Client machine</small>
                                    </span>
                                    <span className="access-permission">
                                        <Check size={13} /> Autorisé
                                    </span>
                                </div>
                            </div>
                            <h3>
                                Les bonnes personnes.
                                <br />
                                Les bons accès.
                            </h3>
                            <p>
                                Authentifiez les utilisateurs et les clients machine, et définissez les accès à vos
                                dépôts.
                            </p>
                        </article>
                        <article className="feature-card feature-explore">
                            <div className="card-heading">
                                <span className="feature-icon">
                                    <Search size={20} />
                                </span>
                                <span>02 / EXPLORATION</span>
                            </div>
                            <div className="artifact-illustration" aria-hidden="true">
                                <div className="artifact-search">
                                    <Search size={15} /> Rechercher un artefact <span>⌘ K</span>
                                </div>
                                <div className="artifact-row">
                                    <span className="artifact-icon">
                                        <Box size={16} />
                                    </span>
                                    <span>
                                        Images<small>Conteneurs &amp; services</small>
                                    </span>
                                    <ArrowUpRight size={15} />
                                </div>
                                <div className="artifact-row">
                                    <span className="artifact-icon model">
                                        <Layers3 size={16} />
                                    </span>
                                    <span>
                                        Modèles<small>Artefacts IA</small>
                                    </span>
                                    <ArrowUpRight size={15} />
                                </div>
                            </div>
                            <h3>
                                Tout ce qui compte,
                                <br />à portée de vue.
                            </h3>
                            <p>
                                Retrouvez et explorez vos images et artefacts OCI, y compris les modèles destinés à
                                l’IA.
                            </p>
                        </article>
                    </div>
                </section>
                <footer className="landing-footer wrap">
                    <a className="brand footer-brand" href="#top">
                        <span className="brand-mark">
                            <span />
                            <span />
                            <span />
                        </span>{' '}
                        hawse<span className="brand-period">.</span>
                    </a>
                    <p>Un meilleur point d’entrée pour vos registres.</p>
                    <span>
                        Construit avec intention. <span className="footer-dot">●</span>
                    </span>
                </footer>
            </main>
        </>
    );
}
