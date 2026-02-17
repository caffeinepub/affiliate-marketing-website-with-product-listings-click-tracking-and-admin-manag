import { Heart } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function SiteFooter() {
  const currentYear = new Date().getFullYear();
  const appIdentifier = encodeURIComponent(
    typeof window !== 'undefined' ? window.location.hostname : 'lootghar-deal'
  );

  return (
    <footer className="border-t bg-muted/30 mt-16">
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img
                src="/assets/generated/site-logo.dim_512x192.png"
                alt="LootGhar Deal Logo"
                className="h-10 w-auto"
              />
              <span className="text-lg font-bold">LootGhar Deal</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Your trusted source for the best deals from Amazon, Flipkart, and more. Save money on products you love.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="/" className="hover:text-primary transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="/offers" className="hover:text-primary transition-colors">
                  Browse Deals
                </a>
              </li>
              <li>
                <a href="/guides" className="hover:text-primary transition-colors">
                  Shopping Guides
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Affiliate Disclosure</h3>
            <p className="text-sm text-muted-foreground">
              LootGhar Deal contains affiliate links. We may earn a commission when you click on
              links or make purchases through our affiliate partners. This comes at no additional
              cost to you.
            </p>
          </div>
        </div>

        <Separator className="my-6" />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>
            © {currentYear} LootGhar Deal. All rights reserved.
          </p>
          <p className="flex items-center gap-1">
            Built with <Heart className="h-4 w-4 text-primary fill-primary" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appIdentifier}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium hover:text-primary transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>

        <div className="mt-6 p-4 bg-accent/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            <strong>Disclaimer:</strong> Prices and availability are subject to change. 
            LootGhar Deal is not responsible for pricing errors or product availability on merchant websites. 
            Always verify details on the merchant's site before making a purchase.
          </p>
        </div>
      </div>
    </footer>
  );
}
