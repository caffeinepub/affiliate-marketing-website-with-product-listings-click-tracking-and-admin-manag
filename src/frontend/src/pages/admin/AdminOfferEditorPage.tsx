import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from '@tanstack/react-router';
import { useGetOffer, useCreateOffer, useUpdateOffer, useUpdateOfferStatus } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { OfferStatus } from '../../backend';
import { CATEGORY_AMAZON, CATEGORY_FLIPKART, CATEGORY_OTHER, PREDEFINED_CATEGORIES } from '../../utils/offerCategories';

export default function AdminOfferEditorPage() {
  const { offerId } = useParams({ from: '/admin/offers/$offerId' });
  const navigate = useNavigate();
  const isNew = offerId === 'new';

  const { data: existingOffer } = useGetOffer(isNew ? '' : offerId);
  const createOffer = useCreateOffer();
  const updateOffer = useUpdateOffer();
  const updateStatus = useUpdateOfferStatus();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [affiliateUrl, setAffiliateUrl] = useState('');
  const [category, setCategory] = useState<string>(CATEGORY_AMAZON);
  const [customCategory, setCustomCategory] = useState('');
  const [tags, setTags] = useState('');

  useEffect(() => {
    if (existingOffer && !isNew) {
      setTitle(existingOffer.title);
      setDescription(existingOffer.description);
      setImage(existingOffer.image || '');
      setAffiliateUrl(existingOffer.affiliateUrl);
      
      const isPredefined = PREDEFINED_CATEGORIES.includes(existingOffer.category as any);
      if (isPredefined) {
        setCategory(existingOffer.category);
        setCustomCategory('');
      } else {
        setCategory('custom');
        setCustomCategory(existingOffer.category);
      }
      
      setTags(existingOffer.tags.join(', '));
    }
  }, [existingOffer, isNew]);

  const validateForm = () => {
    if (!title.trim()) {
      toast.error('Title is required');
      return false;
    }
    if (!affiliateUrl.trim()) {
      toast.error('Affiliate URL is required');
      return false;
    }
    try {
      new URL(affiliateUrl);
    } catch {
      toast.error('Invalid affiliate URL format');
      return false;
    }
    
    const finalCategory = category === 'custom' ? customCategory.trim() : category;
    if (!finalCategory) {
      toast.error('Category is required');
      return false;
    }
    
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      const tagArray = tags
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t);

      const finalCategory = category === 'custom' ? customCategory.trim() : category;
      const imageValue = image.trim() || null;

      if (isNew) {
        await createOffer.mutateAsync({
          title: title.trim(),
          description: description.trim(),
          image: imageValue,
          affiliateUrl: affiliateUrl.trim(),
          category: finalCategory,
          tags: tagArray,
          status: OfferStatus.pending,
        });
        toast.success('Offer created successfully!');
      } else {
        await updateOffer.mutateAsync({
          id: offerId,
          title: title.trim(),
          description: description.trim(),
          image: imageValue,
          affiliateUrl: affiliateUrl.trim(),
          category: finalCategory,
          tags: tagArray,
          status: existingOffer?.status || OfferStatus.pending,
        });
        toast.success('Offer updated successfully!');
      }

      navigate({ to: '/admin/offers' });
    } catch (error: any) {
      console.error('Error saving offer:', error);
      if (error.message?.includes('Unauthorized')) {
        toast.error('You must be an admin to save offers');
      } else {
        toast.error(error.message || 'Failed to save offer');
      }
    }
  };

  const handlePublish = async () => {
    if (!existingOffer) return;
    try {
      await updateStatus.mutateAsync({
        id: existingOffer.id,
        status: OfferStatus.approved,
      });
      toast.success('Offer published!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to publish offer');
    }
  };

  const handleDisable = async () => {
    if (!existingOffer) return;
    try {
      await updateStatus.mutateAsync({
        id: existingOffer.id,
        status: OfferStatus.disabled,
      });
      toast.success('Offer disabled');
    } catch (error: any) {
      toast.error(error.message || 'Failed to disable offer');
    }
  };

  const isSaving = createOffer.isPending || updateOffer.isPending;

  return (
    <div className="py-12">
      <div className="container-custom max-w-3xl">
        <Link to="/admin/offers">
          <Button variant="ghost" className="mb-6 gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Offers
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <CardTitle>{isNew ? 'Create New Offer' : 'Edit Offer'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter offer title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter offer description"
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Image URL (optional)</Label>
              <Input
                id="image"
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="affiliateUrl">Affiliate URL *</Label>
              <Input
                id="affiliateUrl"
                type="url"
                value={affiliateUrl}
                onChange={(e) => setAffiliateUrl(e.target.value)}
                placeholder="https://example.com/affiliate?id=123"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={CATEGORY_AMAZON}>{CATEGORY_AMAZON}</SelectItem>
                  <SelectItem value={CATEGORY_FLIPKART}>{CATEGORY_FLIPKART}</SelectItem>
                  <SelectItem value={CATEGORY_OTHER}>{CATEGORY_OTHER}</SelectItem>
                  <SelectItem value="custom">Custom Category</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {category === 'custom' && (
              <div className="space-y-2">
                <Label htmlFor="customCategory">Custom Category Name *</Label>
                <Input
                  id="customCategory"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Enter custom category name"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (comma-separated)</Label>
              <Input
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g., savings, high-yield, secure"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <Button onClick={handleSave} disabled={isSaving} className="gap-2">
                <Save className="h-4 w-4" />
                {isSaving ? 'Saving...' : 'Save'}
              </Button>

              {!isNew && existingOffer && (
                <>
                  {existingOffer.status !== OfferStatus.approved && (
                    <Button
                      onClick={handlePublish}
                      disabled={updateStatus.isPending}
                      variant="default"
                      className="gap-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Publish
                    </Button>
                  )}
                  {existingOffer.status !== OfferStatus.disabled && (
                    <Button
                      onClick={handleDisable}
                      disabled={updateStatus.isPending}
                      variant="destructive"
                      className="gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Disable
                    </Button>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
