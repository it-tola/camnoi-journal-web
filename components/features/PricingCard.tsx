import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CheckList } from "@/components/ui/CheckList";

interface PricingCardProps {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  isHighlighted: boolean;
}

export function PricingCard({ name, price, period, description, features, cta, isHighlighted }: PricingCardProps) {
  return (
    <Card as="article" className={`flex flex-col p-6 ${isHighlighted ? "border-2 border-brand" : ""}`}>
      <h3 className="text-xl font-semibold">{name}</h3>
      <p className="mt-1 text-muted">{description}</p>
      <p className="mt-6 text-4xl font-semibold tracking-tight">{price}</p>
      <p className="text-muted">{period}</p>
      <div className="my-6"><CheckList items={features} /></div>
      <Button href="/submit" variant={isHighlighted ? "primary" : "outline"} className="mt-auto">{cta}</Button>
    </Card>
  );
}
