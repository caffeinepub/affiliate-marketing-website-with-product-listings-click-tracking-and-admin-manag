import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useGetAllOffers, useDeleteOffer } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminOffersPage() {
  const { data: offers = [], isLoading } = useGetAllOffers();
  const deleteOffer = useDeleteOffer();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [offerToDelete, setOfferToDelete] = useState<string | null>(null);

  const handleDeleteClick = (offerId: string) => {
    setOfferToDelete(offerId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!offerToDelete) return;

    try {
      await deleteOffer.mutateAsync(offerToDelete);
      toast.success('Offer deleted successfully');
      setDeleteDialogOpen(false);
      setOfferToDelete(null);
    } catch (error: any) {
      console.error('Error deleting offer:', error);
      if (error.message?.includes('Unauthorized')) {
        toast.error('You must be an admin to delete offers');
      } else {
        toast.error(error.message || 'Failed to delete offer');
      }
    }
  };

  return (
    <div className="py-12">
      <div className="container-custom">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold font-display mb-2">Manage Offers</h1>
            <p className="text-muted-foreground">Create and edit affiliate offers</p>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/quick-add">
              <Button variant="outline" className="gap-2">
                <Sparkles className="h-4 w-4" />
                Quick Add
              </Button>
            </Link>
            <Link to="/admin/offers/$offerId" params={{ offerId: 'new' }}>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Offer
              </Button>
            </Link>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Offers</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-center py-8 text-muted-foreground">Loading offers...</p>
            ) : offers.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">No offers yet. Create one to get started.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {offers.map((offer) => (
                    <TableRow key={offer.id}>
                      <TableCell className="font-medium">{offer.title}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{offer.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            offer.status === 'approved'
                              ? 'default'
                              : offer.status === 'disabled'
                              ? 'destructive'
                              : 'outline'
                          }
                        >
                          {offer.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Link to="/admin/offers/$offerId" params={{ offerId: offer.id }}>
                            <Button variant="ghost" size="sm" className="gap-2">
                              <Edit className="h-4 w-4" />
                              Edit
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="gap-2 text-destructive hover:text-destructive"
                            onClick={() => handleDeleteClick(offer.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Offer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this offer? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteOffer.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
