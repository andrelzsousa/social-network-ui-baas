"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Post } from "@/types";
import { format } from "date-fns";
import { Heart, MessageCircle, User } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface PostCardProps {
  post: Post;
  onCommentClick: (post: Post) => void;
}

export function PostCard({ post, onCommentClick }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center space-x-4">
          <Avatar>
            <AvatarImage src={post.user.avatarUrl} />
            <AvatarFallback>
              <User />
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">{post.user.username}</p>
            <p className="text-sm text-muted-foreground">
              {format(new Date(post.createdAt), "dd/MM/yyyy HH:mm")}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="mb-4">{post.content}</p>
        {post.imageUrl && (
          <div className="relative aspect-video">
            <Image
              src={post.imageUrl}
              alt="Post image"
              layout="fill"
              objectFit="cover"
              className="rounded-md"
            />
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="ghost" onClick={handleLike}>
          <Heart
            className={`mr-2 h-5 w-5 ${
              isLiked ? "fill-red-500 text-red-500" : ""
            }`}
          />
          {likeCount}
        </Button>
        <Button variant="ghost" onClick={() => onCommentClick(post)}>
          <MessageCircle className="mr-2 h-5 w-5" />
          {post.comments.length}
        </Button>
      </CardFooter>
    </Card>
  );
}
