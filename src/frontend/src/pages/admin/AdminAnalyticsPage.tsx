import { useMemo } from 'react';
import { useGetAllOffers } from '../../hooks/useQueries';
import { useGetClickCount, useGetClickEvents } from '../../hooks/useAnalytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { BarChart3 } from 'lucide-react';

function OfferAnalyticsRow({ offerId }: { offerId: string }) {
  const { data: clickCount = 0 } = useGetClickCount(offerId);
  const { data: clickEvents = [] } = useGetClickEvents(offerId);
  const { data: offers = [] } = useGetAllOffers();

  const offer = offers.find((o) => o.id === offerId);

  const last7Days = useMemo(() => {
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
    return clickEvents.filter((event) => {
      const eventTime = Number(event.timestamp) / 1000000;
      return eventTime >= sevenDaysAgo;
    }).length;
  }, [clickEvents]);

  const last30Days = useMemo(() => {
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    return clickEvents.filter((event) => {
      const eventTime = Number(event.timestamp) / 1000000;
      return eventTime >= thirtyDaysAgo;
    }).length;
  }, [clickEvents]);

  if (!offer) return null;

  return (
    <TableRow>
      <TableCell className="font-medium">{offer.title}</TableCell>
      <TableCell className="text-center">{clickCount}</TableCell>
      <TableCell className="text-center">{last7Days}</TableCell>
      <TableCell className="text-center">{last30Days}</TableCell>
    </TableRow>
  );
}

export default function AdminAnalyticsPage() {
  const { data: offers = [], isLoading } = useGetAllOffers();

  return (
    <div className="py-12">
      <div className="container-custom">
        <div className="mb-8">
          <h1 className="text-4xl font-bold font-display mb-2 flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-primary" />
            Analytics
          </h1>
          <p className="text-muted-foreground">Track affiliate link clicks and performance</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Click Analytics by Offer</CardTitle>
            <CardDescription>
              View total clicks and time-series data for each affiliate offer
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-center py-8 text-muted-foreground">Loading analytics...</p>
            ) : offers.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">
                No offers available. Create offers to start tracking clicks.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Offer</TableHead>
                    <TableHead className="text-center">Total Clicks</TableHead>
                    <TableHead className="text-center">Last 7 Days</TableHead>
                    <TableHead className="text-center">Last 30 Days</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {offers.map((offer) => (
                    <OfferAnalyticsRow key={offer.id} offerId={offer.id} />
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
