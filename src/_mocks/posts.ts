import { Post } from "@/types";
import { mockUsers } from "./users";

export const mockPosts: Post[] = [
  {
    id: "1",
    user: mockUsers[0],
    content: "Este é o meu primeiro post na SocialNet! 🎉",
    likes: 10,
    comments: [
      {
        id: "1",
        text: "Bem-vindo!",
        user: mockUsers[1],
        createdAt: "2023-10-27T10:01:00Z",
      },
      {
        id: "2",
        text: "Legal!",
        user: mockUsers[2],
        createdAt: "2023-10-27T10:02:00Z",
      },
    ],
    createdAt: "2023-10-27T10:00:00Z",
  },
  {
    id: "2",
    user: mockUsers[1],
    content: "Olha essa foto que eu tirei!",
    imageUrl: "https://picsum.photos/seed/picsum/600/400",
    likes: 25,
    comments: [],
    createdAt: "2023-10-27T11:30:00Z",
  },
  {
    id: "3",
    user: mockUsers[2],
    content: "Acabei de ler um livro incrível. Recomendo!",
    likes: 5,
    comments: [
      {
        id: "3",
        text: "Qual livro?",
        user: mockUsers[0],
        createdAt: "2023-10-27T12:05:00Z",
      },
    ],
    createdAt: "2023-10-27T12:00:00Z",
  },
];
