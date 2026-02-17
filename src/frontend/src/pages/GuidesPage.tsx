import { useGetAllPosts } from '../hooks/useQueries';
import PostCard from '../components/posts/PostCard';
import { PostStatus } from '../backend';

export default function GuidesPage() {
  const { data: posts = [], isLoading } = useGetAllPosts();
  const publishedPosts = posts.filter((post) => post.status === PostStatus.published);

  return (
    <div className="py-12">
      <div className="container-custom">
        <div className="mb-8">
          <h1 className="text-4xl font-bold font-display mb-4">Guides & Resources</h1>
          <p className="text-lg text-muted-foreground">
            Learn how to maximize your affiliate earnings with our expert guides
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading guides...</p>
          </div>
        ) : publishedPosts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No guides available yet.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
