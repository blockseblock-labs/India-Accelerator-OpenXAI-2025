"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface Post {
    id: number;
    created_at: string;
    title: string;
    content: string;
    anonymous_username: string;
}

interface Comment {
    id: number;
    created_at: string;
    content: string;
    anonymous_username: string;
}

export default function PostPage() {
    const params = useParams();
    const postId = params.postId as string;

    const [post, setPost] = useState<Post | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // New comment state
    const [newComment, setNewComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchPostAndComments = async () => {
        if (!postId) return;
        setIsLoading(true);
        try {
            const [postResponse, commentsResponse] = await Promise.all([
                fetch(`/api/community/posts/${postId}`),
                fetch(`/api/community/posts/${postId}/comments`)
            ]);

            if (!postResponse.ok) throw new Error('Failed to fetch post');
            if (!commentsResponse.ok) throw new Error('Failed to fetch comments');

            const { post: fetchedPost } = await postResponse.json();
            const { comments: fetchedComments } = await commentsResponse.json();

            setPost(fetchedPost);
            setComments(fetchedComments);

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPostAndComments();
    }, [postId]);

    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        setIsSubmitting(true);

        try {
            const response = await fetch(`/api/community/posts/${postId}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: newComment }),
            });

            if (!response.ok) {
                const { error } = await response.json();
                throw new Error(error || 'Failed to post comment');
            }

            setNewComment('');
            await fetchPostAndComments(); // Refresh comments

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) return <div className="p-8 bg-background text-foreground">Loading post...</div>;
    if (error) return <div className="p-8 bg-background text-red-500">Error: {error}</div>;
    if (!post) return <div className="p-8 bg-background text-foreground">Post not found.</div>;

    return (
        <div className="flex flex-col items-center min-h-screen bg-background p-4">
            <div className="w-full max-w-3xl mx-auto pb-12">
                <header className="mb-8">
                    <Link href="/community" className="text-sm font-medium text-primary hover:underline">
                        &larr; Back to Community Forum
                    </Link>
                </header>

                <main className="p-8 bg-card text-card-foreground rounded-lg shadow-md">
                    <h1 className="text-3xl font-bold">{post.title}</h1>
                    <div className="text-sm text-muted-foreground mt-2">
                        Posted by {post.anonymous_username} on {new Date(post.created_at).toLocaleDateString()}
                    </div>
                    <p className="mt-6 whitespace-pre-wrap">{post.content}</p>
                </main>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold text-foreground mb-4">Comments</h2>
                    <div className="space-y-4">
                        {comments.map(comment => (
                            <div key={comment.id} className="p-4 bg-card text-card-foreground rounded-lg shadow-sm">
                                <p>{comment.content}</p>
                                <div className="text-xs text-muted-foreground mt-2">
                                    By {comment.anonymous_username} on {new Date(comment.created_at).toLocaleDateString()}
                                </div>
                            </div>
                        ))}
                        {comments.length === 0 && <p className="text-muted-foreground">No comments yet.</p>}
                    </div>
                </section>

                <section className="mt-8">
                     <form onSubmit={handleCommentSubmit} className="p-8 bg-card text-card-foreground rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4">Add a Comment</h2>
                        <textarea 
                            rows={4}
                            value={newComment}
                            onChange={e => setNewComment(e.target.value)}
                            placeholder="Share your thoughts..."
                            required
                            className="w-full px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                        <button 
                            type="submit"
                            disabled={isSubmitting}
                            className="mt-4 w-full py-2 px-4 bg-primary text-primary-foreground font-semibold rounded-md hover:bg-primary/90 disabled:opacity-50"
                        >
                            {isSubmitting ? 'Posting...' : 'Post Comment'}
                        </button>
                    </form>
                </section>
            </div>
        </div>
    );
}