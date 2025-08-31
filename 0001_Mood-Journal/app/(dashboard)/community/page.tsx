"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Post {
    id: number;
    created_at: string;
    title: string;
    content: string;
    anonymous_username: string;
    comment_count: number;
}

export default function CommunityPage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Form state
    const [newPostTitle, setNewPostTitle] = useState('');
    const [newPostContent, setNewPostContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchPosts = async () => {
        try {
            const response = await fetch('/api/community/posts');
            if (!response.ok) throw new Error('Failed to fetch posts');
            const { posts: fetchedPosts } = await response.json();
            // Simulate comment count for demo purposes
            const postsWithCommentCount = fetchedPosts.map((post: Post) => ({
                ...post,
                comment_count: Math.floor(Math.random() * 25),
            }));
            setPosts(postsWithCommentCount);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    const handleSubmitPost = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            const response = await fetch('/api/community/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: newPostTitle, content: newPostContent }),
            });

            if (!response.ok) {
                const { error } = await response.json();
                throw new Error(error || 'Failed to submit post');
            }

            // Reset form and refresh posts
            setNewPostTitle('');
            setNewPostContent('');
            await fetchPosts();

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col items-center min-h-screen bg-background p-4">
            <div className="w-full max-w-4xl mx-auto pb-12">
                <header className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-foreground">Community Forum</h1>
                    <Link href="/" className="text-sm font-medium text-primary hover:underline">
                        &larr; Back to Journal
                    </Link>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Posts List */}
                    <main className="md:col-span-2 p-8 bg-card text-card-foreground rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4">Recent Posts</h2>
                                                {isLoading && <p>Loading posts...</p>}
                        {error && <p className="text-red-500">{error}</p>}
                        {!isLoading && !error && posts.length === 0 && (
                            <p className="text-muted-foreground">No posts yet. Be the first to share something!</p>
                        )}
                        <div className="space-y-4">
                            {posts.map(post => (
                                <Link href={`/community/posts/${post.id}`} key={post.id} className="block p-4 border border-border rounded-md hover:bg-accent transition-colors">
                                    <h3 className="font-semibold text-primary">{post.title}</h3>
                                    <p className="text-sm text-muted-foreground truncate">{post.content}</p>
                                    <div className="text-xs text-muted-foreground mt-2 flex justify-between">
                                        <span>Posted by {post.anonymous_username} on {new Date(post.created_at).toLocaleDateString()}</span>
                                        <span>{post.comment_count} comments</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </main>

                    {/* New Post Form */}
                    <aside className="p-8 bg-card text-card-foreground rounded-lg shadow-md h-fit">
                        <h2 className="text-xl font-semibold mb-4">Create a New Post</h2>
                        <form onSubmit={handleSubmitPost} className="space-y-4">
                            <div>
                                <label htmlFor="title" className="block text-sm font-medium">Title</label>
                                <input 
                                    type="text" 
                                    id="title"
                                    value={newPostTitle}
                                    onChange={e => setNewPostTitle(e.target.value)}
                                    required
                                    className="mt-1 w-full px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                                />
                            </div>
                            <div>
                                <label htmlFor="content" className="block text-sm font-medium">Content</label>
                                <textarea 
                                    id="content"
                                    rows={5}
                                    value={newPostContent}
                                    onChange={e => setNewPostContent(e.target.value)}
                                    required
                                    className="mt-1 w-full px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                                />
                            </div>
                            <button 
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full py-2 px-4 bg-primary text-primary-foreground font-semibold rounded-md hover:bg-primary/90 disabled:opacity-50"
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit Post'}
                            </button>
                        </form>
                    </aside>
                </div>
            </div>
        </div>
    );
}