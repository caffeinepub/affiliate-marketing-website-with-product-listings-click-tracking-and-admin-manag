import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';

export default function AffiliateDisclosureInline() {
  return (
    <Alert className="bg-accent/30 border-accent">
      <Info className="h-4 w-4" />
      <AlertDescription className="text-sm">
        <strong>Affiliate Disclosure:</strong> This is an affiliate link. We may earn a commission
        if you make a purchase through this link, at no additional cost to you. We only recommend
        products and services we believe will add value to our readers.
      </AlertDescription>
    </Alert>
  );
}
