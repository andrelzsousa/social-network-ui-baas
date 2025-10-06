"use client";

import { CommentsSheet } from "@/components/feed/comments-sheet";
import { CreatePostDialog } from "@/components/feed/create-post-dialog";
import { PostCard } from "@/components/feed/post-card";
import { Button } from "@/components/ui/button";
import { Comment, Post } from "@/types";
import { useEffect, useState } from "react";
import { getPosts, likePost, unlikePost } from "@/api/posts";
import { useAuth } from "@/providers/AuthProvider/useAuth";

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setLoading] = useState(true);
  const { user } = useAuth();
  const [isCreatePostOpen, setCreatePostOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isCommentsSheetOpen, setCommentsSheetOpen] = useState(false);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const fetchedPosts = await getPosts(user?.id);
        setPosts(fetchedPosts);
      } catch (error) {
        console.error("Erro ao buscar posts:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user !== undefined) {
      fetchPosts();
    }
  }, [user]);

  const handleLikeToggle = async (postId: string, isLiked: boolean) => {
    if (!user) return;

    // Optimistic UI update
    setPosts((currentPosts) =>
      currentPosts.map((p) => {
        if (p.id === postId) {
          return {
            ...p,
            isLiked: !isLiked,
            likes: isLiked ? p.likes - 1 : p.likes + 1,
          };
        }
        return p;
      })
    );

    try {
      if (isLiked) {
        await unlikePost(postId, user.id);
      } else {
        await likePost(postId, user.id);
      }
    } catch (error) {
      console.error("Erro ao curtir o post:", error);
      // remover like se falhar
      setPosts((currentPosts) =>
        currentPosts.map((p) => {
          if (p.id === postId) {
            return {
              ...p,
              isLiked: isLiked,
              likes: isLiked ? p.likes + 1 : p.likes - 1,
            };
          }
          return p;
        })
      );
    }
  };

  const handlePostCreated = (post: Post) => {
    setPosts([post, ...posts]);
  };

  const handleCommentClick = (post: Post) => {
    setSelectedPost(post);
    setCommentsSheetOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Carregando posts...</p>
      </div>
    );
  }

  return (
    <div className="py-8 w-full">
      <div className="flex justify-end mb-4">
        <Button onClick={() => setCreatePostOpen(true)}>Criar post</Button>
      </div>
      <div className="space-y-4">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onCommentClick={handleCommentClick}
            onLikeToggle={handleLikeToggle}
            comments={comments}
          />
        ))}
      </div>
      <CreatePostDialog
        isOpen={isCreatePostOpen}
        onOpenChange={setCreatePostOpen}
        onPostCreated={handlePostCreated}
      />
      <CommentsSheet
        post={selectedPost}
        isOpen={isCommentsSheetOpen}
        onOpenChange={setCommentsSheetOpen}
        comments={comments}
        setComments={setComments}
      />
    </div>
  );
}
