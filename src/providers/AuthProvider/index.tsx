import { useEffect, useState } from "react";
import { AuthContext } from "./context";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { usePathname, useRouter } from "next/navigation";
import { AppRoutes, isPrivateRoute, isPublicRoute } from "@/lib/routes";
import { User } from "@/types/user";
import { getUserDocument } from "@/api/user";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  console.log("user", user);

  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDoc = await getUserDocument(user.uid);
        setUser(userDoc as User);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const isPrivate = isPrivateRoute(pathname);
    const isPublic = isPublicRoute(pathname);

    if (!user && isPrivate) {
      router.push(AppRoutes.LOGIN);
    }

    if (user && isPublic) {
      router.push(AppRoutes.FEED);
    }
  }, [user, isLoading, pathname, router]);

  return (
    <AuthContext.Provider value={{ user, setUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
