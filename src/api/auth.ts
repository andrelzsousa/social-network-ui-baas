import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { createUserDocument } from "./user";
import { z } from "zod";
import { SignUpFormSchema } from "@/components/auth/sign-up-form";

export const createUser = async (values: z.infer<typeof SignUpFormSchema>) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      values.email,
      values.password
    );

    await createUserDocument({
      id: userCredential.user.uid,
      username: values.username,
      email: values.email,
      birthdate: values.dob.toISOString(),
      profileImage: values.avatar?.name || "",
    });

    return userCredential;
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const signIn = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    return userCredential;
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error(error);
  }
};
