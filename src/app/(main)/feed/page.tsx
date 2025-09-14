"use client";

import { mockPosts } from "@/_mocks/posts";
import { CommentsSheet } from "@/components/feed/comments-sheet";
import { CreatePostDialog } from "@/components/feed/create-post-dialog";
import { PostCard } from "@/components/feed/post-card";
import { Button } from "@/components/ui/button";
import { Post } from "@/types";
import { useState } from "react";

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>(mockPosts);
  const [isCreatePostOpen, setCreatePostOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isCommentsSheetOpen, setCommentsSheetOpen] = useState(false);

  const handlePostCreated = (post: Post) => {
    setPosts([post, ...posts]);
  };

  const handleCommentClick = (post: Post) => {
    setSelectedPost(post);
    setCommentsSheetOpen(true);
  };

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
      />
    </div>
  );
}
