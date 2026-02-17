import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { ArrowRight, TrendingUp, Shield, Zap } from 'lucide-react';
import { useGetAllOffers } from '../hooks/useQueries';
import OfferCard from '../components/offers/OfferCard';
import { OfferStatus } from '../backend';

export default function HomePage() {
  const { data: offers = [], isLoading } = useGetAllOffers();
  const featuredOffers = offers
    .filter((offer) => offer.status === OfferStatus.approved)
    .slice(0, 3);

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background py-20 md:py-32">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-display tracking-tight">
                Discover Amazing Deals
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground">
                Find the best deals from Amazon, Flipkart, and more. Save money on products you love with our curated selection of top offers.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/offers">
                  <Button size="lg" className="gap-2">
                    Browse All Deals
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/guides">
                  <Button size="lg" variant="outline">
                    Shopping Guides
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative">
              <img
                src="/assets/generated/hero-illustration.dim_1600x900.png"
                alt="LootGhar Deal - Best Deals and Offers"
                className="w-full h-auto rounded-lg shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-muted/30">
        <div className="container-custom">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Best Deals</h3>
              <p className="text-muted-foreground">
                Handpicked offers from top brands with the best prices
              </p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Trusted Sources</h3>
              <p className="text-muted-foreground">
                All deals verified from reputable retailers like Amazon and Flipkart
              </p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Updated Daily</h3>
              <p className="text-muted-foreground">
                Fresh deals added regularly so you never miss out
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container-custom">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold font-display mb-2">Featured Deals</h2>
              <p className="text-muted-foreground">
                Check out these top picks from our collection
              </p>
            </div>
            <Link to="/offers">
              <Button variant="outline" className="gap-2">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading offers...</p>
            </div>
          ) : featuredOffers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No offers available yet.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredOffers.map((offer) => (
                <OfferCard key={offer.id} offer={offer} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
