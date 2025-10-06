import {
  addDoc,
  collection,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  doc,
  runTransaction,
  getDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Post, Comment } from "@/types";
import { User } from "@/types/user";
import { uploadFile } from "./storage";

interface CreatePostData {
  content: string;
  image?: File;
}

export const createPost = async (user: User, postData: CreatePostData) => {
  let imageUrl = "";
  if (postData.image) {
    const filePath = `posts/${user.id}/${Date.now()}_${postData.image.name}`;
    imageUrl = await uploadFile(postData.image, filePath);
  }

  const postPayload = {
    content: postData.content,
    authorId: user.id,
    authorName: user.username,
    authorImageUrl: user.profileImage || "",
    imageUrl,
    likesCount: 0,
    commentsCount: 0,
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, "posts"), postPayload);

  return {
    id: docRef.id,
    content: postData.content,
    user: {
      id: user.id,
      username: user.username,
      avatarUrl: user.profileImage || "",
    },
    commentsCount: 0,
    imageUrl,
    likes: 0,
    comments: [],
    createdAt: new Date().toISOString(),
  } as Post;
};

export const getPosts = async (userId?: string): Promise<Post[]> => {
  const postsCollection = collection(db, "posts");
  const q = query(postsCollection, orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(q);

  const posts = await Promise.all(
    querySnapshot.docs.map(async (docRef) => {
      const data = docRef.data();
      let isLiked = false;
      if (userId) {
        const likeRef = doc(db, "posts", docRef.id, "likes", userId);
        const likeDoc = await getDoc(likeRef);
        isLiked = likeDoc.exists();
      }

      return {
        id: docRef.id,
        content: data.content,
        user: {
          id: data.authorId,
          username: data.authorName,
          avatarUrl: data.authorImageUrl,
        },
        commentsCount: data.commentsCount,
        imageUrl: data.imageUrl,
        likes: data.likesCount,
        comments: [],
        createdAt:
          data.createdAt?.toDate().toISOString() || new Date().toISOString(),
        isLiked,
      } as Post;
    })
  );

  return posts;
};

export const likePost = async (postId: string, userId: string) => {
  const postRef = doc(db, "posts", postId);
  const likeRef = doc(db, "posts", postId, "likes", userId);

  await runTransaction(db, async (transaction) => {
    const postDoc = await transaction.get(postRef);
    if (!postDoc.exists()) {
      throw "Post não encontrado!";
    }

    transaction.set(likeRef, { createdAt: serverTimestamp() });
    transaction.update(postRef, {
      likesCount: postDoc.data().likesCount + 1,
    });
  });
};

export const unlikePost = async (postId: string, userId: string) => {
  const postRef = doc(db, "posts", postId);
  const likeRef = doc(db, "posts", postId, "likes", userId);

  await runTransaction(db, async (transaction) => {
    const postDoc = await transaction.get(postRef);
    if (!postDoc.exists()) {
      throw "Post não encontrado!";
    }

    transaction.delete(likeRef);
    transaction.update(postRef, {
      likesCount: postDoc.data().likesCount - 1,
    });
  });
};

export const getComments = async (postId: string): Promise<Comment[]> => {
  const commentsCollection = collection(db, "posts", postId, "comments");
  const q = query(commentsCollection, orderBy("createdAt", "asc"));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      text: data.text,
      user: {
        id: data.authorId,
        username: data.authorName,
        avatarUrl: data.authorImageUrl,
      },
      createdAt:
        data.createdAt?.toDate().toISOString() || new Date().toISOString(),
    };
  });
};

export const createComment = async (
  postId: string,
  user: User,
  text: string
): Promise<Comment> => {
  const postRef = doc(db, "posts", postId);
  const commentCollection = collection(db, "posts", postId, "comments");

  const commentPayload = {
    text,
    authorId: user.id,
    authorName: user.username,
    authorImageUrl: user.profileImage || "",
    createdAt: serverTimestamp(),
  };

  const batch = writeBatch(db);

  const commentRef = doc(commentCollection);
  batch.set(commentRef, commentPayload);

  batch.update(postRef, {
    commentsCount: (await getDoc(postRef)).data()?.commentsCount + 1,
  });

  await batch.commit();

  return {
    id: commentRef.id,
    text,
    user: {
      id: user.id,
      username: user.username,
      avatarUrl: user.profileImage || "",
    },
    createdAt: new Date().toISOString(),
  };
};

export const deleteComment = async (postId: string, commentId: string) => {
  const postRef = doc(db, "posts", postId);
  const commentRef = doc(db, "posts", postId, "comments", commentId);

  const batch = writeBatch(db);

  batch.delete(commentRef);
  batch.update(postRef, {
    commentsCount: (await getDoc(postRef)).data()?.commentsCount - 1,
  });

  await batch.commit();
};
