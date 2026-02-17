import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import type { Offer } from '../../backend';
import { useTrackAndNavigate } from '../../hooks/useClickTracking';

interface OfferCardProps {
  offer: Offer;
}

export default function OfferCard({ offer }: OfferCardProps) {
  const trackAndNavigate = useTrackAndNavigate();

  const handleShopNow = async () => {
    await trackAndNavigate(offer.id, offer.affiliateUrl);
  };

  return (
    <Card className="hover:shadow-md transition-shadow border-border/50">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          {offer.image && (
            <div className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-muted">
              <img
                src={offer.image}
                alt={offer.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg mb-1 line-clamp-2">
              {offer.title}
            </h3>
            {offer.description && (
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                {offer.description}
              </p>
            )}
            <Button
              onClick={handleShopNow}
              className="w-full sm:w-auto gap-2"
              size="sm"
            >
              Shop Now
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
