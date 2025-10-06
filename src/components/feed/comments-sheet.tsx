"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Comment, Post } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trash2, User } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useAuth } from "@/providers/AuthProvider/useAuth";
import { createComment, deleteComment, getComments } from "@/api/posts";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface CommentsSheetProps {
  post: Post | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  comments: Comment[];
  setComments: Dispatch<SetStateAction<Comment[]>>;
}

const formSchema = z.object({
  comment: z.string().min(1, "O comentário não pode estar vazio."),
});

export function CommentsSheet({
  post,
  isOpen,
  onOpenChange,
  comments,
  setComments,
}: CommentsSheetProps) {
  const [isLoading, setLoading] = useState(false);
  const [isSubmitting, setSubmitting] = useState(false);
  const { user } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      comment: "",
    },
  });

  useEffect(() => {
    if (post && isOpen) {
      setLoading(true);
      getComments(post.id)
        .then(setComments)
        .catch((err) => console.error("Erro ao buscar comentários:", err))
        .finally(() => setLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post, isOpen]);

  if (!post) {
    return null;
  }

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) return;
    setSubmitting(true);
    try {
      const newComment = await createComment(post.id, user, values.comment);
      setComments((prev) => [newComment, ...prev]);
      form.reset();
    } catch (error) {
      console.error("Erro ao criar comentário:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteComment(post.id, commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (error) {
      console.error("Erro ao deletar comentário:", error);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[540px]">
        <SheetHeader className="px-6 py-4">
          <SheetTitle>Comentários</SheetTitle>
          <SheetDescription>
            Veja os comentários para o post de {post.user.username}.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col h-[calc(100%-80px)] py-4 px-6">
          <div className="flex-1 overflow-y-auto pr-4 space-y-4">
            {isLoading ? (
              <p>Carregando comentários...</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="flex items-start space-x-4">
                  <Avatar>
                    <AvatarImage src={comment.user.avatarUrl} />
                    <AvatarFallback>
                      <User />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <p className="font-semibold">{comment.user.username}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(comment.createdAt), {
                            addSuffix: true,
                            locale: ptBR,
                          })}
                        </p>
                      </div>
                      {user?.id === comment.user.id && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleDeleteComment(comment.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <p>{comment.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <Separator className="my-4" />
          <div className="mt-auto">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="flex items-center space-x-2"
              >
                <FormField
                  control={form.control}
                  name="comment"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input
                          placeholder="Adicione um comentário..."
                          {...field}
                          disabled={isSubmitting}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Enviando..." : "Comentar"}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
