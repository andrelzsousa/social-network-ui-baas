import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { User } from "@/types/user";

export const createUserDocument = async (user: User) => {
  try {
    // let avatarUrl = "";
    // if (data.avatar) {
    //   const storageRef = ref(storage, `avatars/${userId}/${data.avatar.name}`);
    //   const snapshot = await uploadBytes(storageRef, data.avatar);
    //   avatarUrl = await getDownloadURL(snapshot.ref);
    // }

    await setDoc(doc(db, "users", user.id), {
      username: user.username,
      email: user.email,
      birthdate: user.birthdate,
      profileImage: user.profileImage,
    });
  } catch (error) {
    console.error("Error creating user document:", error);
    throw error;
  }
};

export const getUserDocument = async (userId: string) => {
  try {
    const userDocRef = doc(db, "users", userId);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() };
    }
    return null;
  } catch (error) {
    console.error("Error getting user document:", error);
    return null;
  }
};
