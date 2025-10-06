"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Post } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { mockUsers } from "@/_mocks/users";
import Image from "next/image";
import { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider/useAuth";
import { createPost } from "@/api/posts";

interface CreatePostDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onPostCreated: (post: Post) => void;
}

const formSchema = z.object({
  content: z.string().min(1, "O conteúdo não pode estar vazio."),
  image: z.any().optional(),
});

export function CreatePostDialog({
  isOpen,
  onOpenChange,
  onPostCreated,
}: CreatePostDialogProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
      // Idealmente, o botão estaria desabilitado se não houver usuário
      console.error("Usuário não autenticado");
      return;
    }

    setSubmitting(true);
    try {
      const newPost = await createPost(user, {
        content: values.content,
        image: values.image,
      });
      onPostCreated(newPost);
      form.reset();
      setImagePreview(null);
      onOpenChange(false);
    } catch (error) {
      console.error("Erro ao criar o post:", error);
      // Aqui você pode adicionar um feedback para o usuário (ex: um toast)
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      form.setValue("image", file);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    form.setValue("image", null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Criar post</DialogTitle>
          <DialogDescription>
            Compartilhe o que está pensando com a rede.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Conteúdo</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="No que você está pensando?"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {imagePreview && (
              <div className="relative">
                <Image
                  src={imagePreview}
                  alt="Preview da imagem"
                  width={400}
                  height={300}
                  className="rounded-md object-cover w-full"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-6 w-6"
                  onClick={handleRemoveImage}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
            <FormField
              control={form.control}
              name="image"
              render={() => (
                <FormItem>
                  <FormLabel
                    htmlFor="image-upload"
                    className="cursor-pointer flex items-center gap-2 text-sm text-muted-foreground"
                  >
                    <ImagePlus className="h-5 w-5" />
                    Adicionar foto
                  </FormLabel>
                  <FormControl>
                    <Input
                      id="image-upload"
                      type="file"
                      className="hidden"
                      onChange={handleImageChange}
                      accept="image/*"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Postando..." : "Postar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
