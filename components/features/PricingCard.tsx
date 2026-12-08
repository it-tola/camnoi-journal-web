import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CheckList } from '@/components/ui/CheckList';

export interface PricingCardProps {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  cta: string;
  href?: string;
  badge?: string;
  isHighlighted?: boolean;
  className?: string;
}

export function PricingCard({
  name,
  price,
  period,
  description,
  features,
  cta,
  href = '/submit',
  badge = 'Most Popular',
  isHighlighted = false,
  className = '',
}: PricingCardProps) {
  return (
    <Card
      as="article"
      className={`flex h-full flex-col p-6 transition-colors ${
        isHighlighted ? 'border-2 border-brand bg-brand/2 shadow-md' : 'border border-border'
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xl font-semibold text-foreground">{name}</h3>
        {isHighlighted && badge && (
          <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand">{badge}</span>
        )}
      </div>

      <p className="mt-1.5 text-sm text-muted">{description}</p>

      <div className="mt-6 flex items-baseline gap-1.5">
        <span className="text-4xl font-semibold tracking-tight text-foreground">{price}</span>
        {period && <span className="text-sm text-muted">{period}</span>}
      </div>

      <div className="my-6 flex-1">
        <CheckList items={features} />
      </div>

      <Button
        href={href}
        variant={isHighlighted ? 'primary' : 'outline'}
        className={`mt-auto w-full ${isHighlighted ? 'shadow-xs' : ''}`}
      >
        {cta}
      </Button>
    </Card>
  );
}
