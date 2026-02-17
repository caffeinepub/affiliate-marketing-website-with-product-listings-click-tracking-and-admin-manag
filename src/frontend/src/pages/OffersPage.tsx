import { useState, useMemo } from 'react';
import { useGetAllOffers } from '../hooks/useQueries';
import OfferCard from '../components/offers/OfferCard';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { OfferStatus } from '../backend';
import { CATEGORY_AMAZON, CATEGORY_FLIPKART, CATEGORY_OTHER, normalizeCategory } from '../utils/offerCategories';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export default function OffersPage() {
  const { data: offers = [], isLoading } = useGetAllOffers();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const publishedOffers = offers.filter((offer) => offer.status === OfferStatus.approved);

  // Group offers by normalized category
  const categorizedOffers = useMemo(() => {
    const categories: Record<string, typeof publishedOffers> = {
      [CATEGORY_AMAZON]: [],
      [CATEGORY_FLIPKART]: [],
      [CATEGORY_OTHER]: [],
    };

    publishedOffers.forEach((offer) => {
      const normalized = normalizeCategory(offer.category);
      if (normalized === CATEGORY_AMAZON) {
        categories[CATEGORY_AMAZON].push(offer);
      } else if (normalized === CATEGORY_FLIPKART) {
        categories[CATEGORY_FLIPKART].push(offer);
      } else {
        categories[CATEGORY_OTHER].push(offer);
      }
    });

    return categories;
  }, [publishedOffers]);

  // Get offers for selected category
  const displayedOffers = useMemo(() => {
    if (selectedCategory === 'all') {
      return publishedOffers;
    }
    return categorizedOffers[selectedCategory] || [];
  }, [selectedCategory, publishedOffers, categorizedOffers]);

  // Apply search filter to displayed offers
  const filteredOffers = useMemo(() => {
    if (!searchQuery.trim()) return displayedOffers;
    const query = searchQuery.toLowerCase();
    return displayedOffers.filter(
      (offer) =>
        offer.title.toLowerCase().includes(query) ||
        offer.description.toLowerCase().includes(query) ||
        offer.tags.some((tag) => tag.toLowerCase().includes(query))
    );
  }, [displayedOffers, searchQuery]);

  // Count offers per category for display
  const categoryCounts = useMemo(() => ({
    all: publishedOffers.length,
    [CATEGORY_AMAZON]: categorizedOffers[CATEGORY_AMAZON].length,
    [CATEGORY_FLIPKART]: categorizedOffers[CATEGORY_FLIPKART].length,
    [CATEGORY_OTHER]: categorizedOffers[CATEGORY_OTHER].length,
  }), [publishedOffers, categorizedOffers]);

  return (
    <div className="py-12 min-h-screen">
      <div className="container-custom max-w-4xl">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold font-display mb-3">Browse Deals</h1>
          <p className="text-muted-foreground text-lg">
            Discover the best affiliate offers across categories
          </p>
        </div>

        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search offers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base"
            />
          </div>
        </div>

        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">
              All ({categoryCounts.all})
            </TabsTrigger>
            <TabsTrigger value={CATEGORY_AMAZON}>
              Amazon ({categoryCounts[CATEGORY_AMAZON]})
            </TabsTrigger>
            <TabsTrigger value={CATEGORY_FLIPKART}>
              Flipkart ({categoryCounts[CATEGORY_FLIPKART]})
            </TabsTrigger>
            <TabsTrigger value={CATEGORY_OTHER}>
              Other ({categoryCounts[CATEGORY_OTHER]})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {isLoading ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">Loading offers...</p>
          </div>
        ) : filteredOffers.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">
              {searchQuery ? 'No offers match your search' : 'No offers available in this category'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOffers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
