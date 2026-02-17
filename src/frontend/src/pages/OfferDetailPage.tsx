import { useParams, Link } from '@tanstack/react-router';
import { useGetOffer } from '../hooks/useQueries';
import { useTrackAndNavigate } from '../hooks/useClickTracking';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ExternalLink, ArrowLeft, Tag } from 'lucide-react';
import AffiliateDisclosureInline from '../components/offers/AffiliateDisclosureInline';
import { OfferStatus } from '../backend';

export default function OfferDetailPage() {
  const { offerId } = useParams({ from: '/offers/$offerId' });
  const { data: offer, isLoading, error } = useGetOffer(offerId);
  const trackAndNavigate = useTrackAndNavigate();

  const handleAffiliateClick = async () => {
    if (!offer) return;
    await trackAndNavigate(offer.id, offer.affiliateUrl);
  };

  if (isLoading) {
    return (
      <div className="container-custom py-12">
        <p className="text-center text-muted-foreground">Loading offer details...</p>
      </div>
    );
  }

  // If offer not found or not approved (for public users), show not found
  if (!offer || (offer.status !== OfferStatus.approved && error)) {
    return (
      <div className="container-custom py-12">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">Offer not found</p>
            <Link to="/offers">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Offers
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="py-12">
      <div className="container-custom max-w-4xl">
        <Link to="/offers">
          <Button variant="ghost" className="mb-6 gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Offers
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4 mb-4">
              <Badge variant="secondary" className="text-sm">
                {offer.category}
              </Badge>
              {offer.status === OfferStatus.approved && (
                <Badge className="bg-primary/10 text-primary border-primary/20">Active</Badge>
              )}
            </div>
            <CardTitle className="text-3xl font-bold font-display">{offer.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {offer.image && (
              <div className="rounded-lg overflow-hidden bg-muted">
                <img
                  src={offer.image}
                  alt={offer.title}
                  className="w-full h-auto max-h-96 object-contain"
                />
              </div>
            )}

            <div>
              <h3 className="text-lg font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground leading-relaxed">{offer.description}</p>
            </div>

            {offer.tags.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {offer.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4">
              <AffiliateDisclosureInline />
            </div>

            <div className="pt-4">
              <Button
                size="lg"
                className="w-full gap-2 text-lg"
                onClick={handleAffiliateClick}
              >
                Get This Deal
                <ExternalLink className="h-5 w-5" />
              </Button>
              <p className="text-xs text-center text-muted-foreground mt-2">
                You will be redirected to the merchant's website
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
