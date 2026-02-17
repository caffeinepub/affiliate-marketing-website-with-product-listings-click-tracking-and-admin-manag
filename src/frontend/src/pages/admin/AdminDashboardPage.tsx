import { Link } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Tag, BarChart3, ArrowRight } from 'lucide-react';
import { useGetAllOffers, useGetAllPosts } from '../../hooks/useQueries';

export default function AdminDashboardPage() {
  const { data: offers = [] } = useGetAllOffers();
  const { data: posts = [] } = useGetAllPosts();

  return (
    <div className="py-12">
      <div className="container-custom">
        <div className="mb-8">
          <h1 className="text-4xl font-bold font-display mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage your affiliate site content and analytics</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-primary" />
                Total Offers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{offers.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Total Posts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{posts.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Link to="/admin/analytics">
                <Button variant="outline" size="sm">
                  View Details
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Manage Offers</CardTitle>
              <CardDescription>Create and edit affiliate offers</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/admin/offers">
                <Button className="w-full gap-2">
                  Go to Offers
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Manage Posts</CardTitle>
              <CardDescription>Create and edit blog posts and guides</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/admin/posts">
                <Button className="w-full gap-2">
                  Go to Posts
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
