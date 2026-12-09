import { Badge } from '@/components/ui/badge';

const RIGHT_LABELS: Record<string, string> = {
    pull: 'pull',
    push: 'push',
    delete: 'delete',
};

/** Badges for registry token rights (pull, push, delete) — not UI row actions. */
export function RegistryRightsBadges({ actions }: { actions: string }) {
    const parts = actions
        .split(',')
        .map((segment) => segment.trim())
        .filter(Boolean);

    return (
        <div className="flex flex-wrap items-center justify-center gap-1">
            {parts.map((part) => (
                <Badge key={part} color="cyan" size="compact">
                    {RIGHT_LABELS[part] ?? part}
                </Badge>
            ))}
        </div>
    );
}