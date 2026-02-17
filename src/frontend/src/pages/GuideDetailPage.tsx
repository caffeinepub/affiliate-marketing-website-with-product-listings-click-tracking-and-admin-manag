import { useParams, Link } from '@tanstack/react-router';
import { useGetPost } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Calendar } from 'lucide-react';

export default function GuideDetailPage() {
  const { postId } = useParams({ from: '/guides/$postId' });
  const { data: post, isLoading } = useGetPost(postId);

  if (isLoading) {
    return (
      <div className="container-custom py-12">
        <p className="text-center text-muted-foreground">Loading guide...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container-custom py-12">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">Guide not found</p>
            <Link to="/guides">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Guides
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const createdDate = new Date(Number(post.createdAt) / 1000000);

  return (
    <div className="py-12">
      <div className="container-custom max-w-4xl">
        <Link to="/guides">
          <Button variant="ghost" className="mb-6 gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Guides
          </Button>
        </Link>

        <article>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                <Calendar className="h-4 w-4" />
                {createdDate.toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
              <CardTitle className="text-3xl font-bold font-display">{post.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-slate dark:prose-invert max-w-none">
                <div className="whitespace-pre-wrap leading-relaxed">{post.body}</div>
              </div>
            </CardContent>
          </Card>
        </article>
      </div>
    </div>
  );
}
