import { useState } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { useCreateOffer } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { inferOfferFromUrl } from '../../utils/affiliateUrlInference';
import { OfferStatus } from '../../backend';

export default function AdminQuickAddOfferPage() {
  const navigate = useNavigate();
  const createOffer = useCreateOffer();

  const [affiliateUrl, setAffiliateUrl] = useState('');
  const [showManualFields, setShowManualFields] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualCategory, setManualCategory] = useState('');

  const handleQuickAdd = async () => {
    if (!affiliateUrl.trim()) {
      toast.error('Please enter an affiliate URL');
      return;
    }

    const inferred = inferOfferFromUrl(affiliateUrl.trim());

    if (!inferred.isValid) {
      toast.error(inferred.errorMessage || 'Invalid URL');
      return;
    }

    // If inference produced a weak title, ask for manual input
    if (inferred.title.length < 5 && !showManualFields) {
      setManualTitle(inferred.title);
      setManualCategory(inferred.category);
      setShowManualFields(true);
      toast.error('Please provide a title for this offer');
      return;
    }

    const finalTitle = showManualFields && manualTitle.trim() 
      ? manualTitle.trim() 
      : inferred.title;
    const finalCategory = showManualFields && manualCategory.trim()
      ? manualCategory.trim()
      : inferred.category;

    if (!finalTitle || finalTitle.length < 3) {
      toast.error('Title must be at least 3 characters');
      return;
    }

    try {
      await createOffer.mutateAsync({
        title: finalTitle,
        description: '',
        image: null,
        affiliateUrl: affiliateUrl.trim(),
        category: finalCategory,
        tags: [],
        status: OfferStatus.pending,
      });

      toast.success('Offer added successfully!');
      navigate({ to: '/admin/offers' });
    } catch (error: any) {
      console.error('Error creating offer:', error);
      if (error.message?.includes('Unauthorized')) {
        toast.error('You must be an admin to add offers');
      } else {
        toast.error(error.message || 'Failed to add offer');
      }
    }
  };

  return (
    <div className="py-12">
      <div className="container-custom max-w-2xl">
        <Link to="/admin/offers">
          <Button variant="ghost" className="mb-6 gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Offers
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <CardTitle>Quick Add Offer</CardTitle>
            </div>
            <CardDescription>
              Paste your affiliate link below and we'll create an offer automatically
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="affiliateUrl">Affiliate URL *</Label>
              <Input
                id="affiliateUrl"
                type="url"
                value={affiliateUrl}
                onChange={(e) => setAffiliateUrl(e.target.value)}
                placeholder="https://amazon.in/product?tag=youraffid"
                className="text-base"
              />
              <p className="text-sm text-muted-foreground">
                We'll automatically detect the vendor and create a title for you
              </p>
            </div>

            {showManualFields && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="manualTitle">Title *</Label>
                  <Input
                    id="manualTitle"
                    value={manualTitle}
                    onChange={(e) => setManualTitle(e.target.value)}
                    placeholder="Enter a title for this offer"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="manualCategory">Category (optional)</Label>
                  <Input
                    id="manualCategory"
                    value={manualCategory}
                    onChange={(e) => setManualCategory(e.target.value)}
                    placeholder="e.g., Amazon, Flipkart, Other"
                  />
                </div>
              </>
            )}

            <Button 
              onClick={handleQuickAdd} 
              disabled={createOffer.isPending} 
              className="w-full gap-2"
              size="lg"
            >
              <Save className="h-4 w-4" />
              {createOffer.isPending ? 'Adding...' : 'Add Offer'}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              You can edit the offer details later from the Manage Offers page
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
