import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from '@tanstack/react-router';
import { useGetPost, useCreatePost, useUpdatePostStatus } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save, CheckCircle, Archive } from 'lucide-react';
import { toast } from 'sonner';
import { PostStatus } from '../../backend';

export default function AdminPostEditorPage() {
  const { postId } = useParams({ from: '/admin/posts/$postId' });
  const navigate = useNavigate();
  const isNew = postId === 'new';

  const { data: existingPost } = useGetPost(isNew ? '' : postId);
  const createPost = useCreatePost();
  const updateStatus = useUpdatePostStatus();

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    if (existingPost && !isNew) {
      setTitle(existingPost.title);
      setSlug(existingPost.slug);
      setBody(existingPost.body);
    }
  }, [existingPost, isNew]);

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (isNew && !slug) {
      setSlug(generateSlug(value));
    }
  };

  const validateForm = () => {
    if (!title.trim()) {
      toast.error('Title is required');
      return false;
    }
    if (!slug.trim()) {
      toast.error('Slug is required');
      return false;
    }
    if (!body.trim()) {
      toast.error('Body content is required');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      const id = isNew ? `post-${Date.now()}` : postId;

      await createPost.mutateAsync({
        id,
        title: title.trim(),
        slug: slug.trim(),
        body: body.trim(),
      });

      toast.success(isNew ? 'Post created successfully!' : 'Post updated successfully!');
      navigate({ to: '/admin/posts' });
    } catch (error: any) {
      console.error('Error saving post:', error);
      toast.error(error.message || 'Failed to save post');
    }
  };

  const handlePublish = async () => {
    if (!existingPost) return;
    try {
      await updateStatus.mutateAsync({
        id: existingPost.id,
        status: PostStatus.published,
      });
      toast.success('Post published!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to publish post');
    }
  };

  const handleArchive = async () => {
    if (!existingPost) return;
    try {
      await updateStatus.mutateAsync({
        id: existingPost.id,
        status: PostStatus.archived,
      });
      toast.success('Post archived');
    } catch (error: any) {
      toast.error(error.message || 'Failed to archive post');
    }
  };

  return (
    <div className="py-12">
      <div className="container-custom max-w-3xl">
        <Link to="/admin/posts">
          <Button variant="ghost" className="mb-6 gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Posts
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <CardTitle>{isNew ? 'Create New Post' : 'Edit Post'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Enter post title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="post-url-slug"
              />
              <p className="text-xs text-muted-foreground">
                URL-friendly version of the title (auto-generated)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="body">Content *</Label>
              <Textarea
                id="body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your post content here..."
                rows={12}
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <Button onClick={handleSave} disabled={createPost.isPending} className="gap-2">
                <Save className="h-4 w-4" />
                {createPost.isPending ? 'Saving...' : 'Save'}
              </Button>

              {!isNew && existingPost && (
                <>
                  {existingPost.status !== PostStatus.published && (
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
                  {existingPost.status !== PostStatus.archived && (
                    <Button
                      onClick={handleArchive}
                      disabled={updateStatus.isPending}
                      variant="destructive"
                      className="gap-2"
                    >
                      <Archive className="h-4 w-4" />
                      Archive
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
