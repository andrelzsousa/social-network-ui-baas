export enum AppRoutes {
  LOGIN = "/login",
  SIGNUP = "/sign-up",
  FEED = "/feed",
}

export const publicRoutes = [AppRoutes.LOGIN, AppRoutes.SIGNUP];
export const privateRoutes = [AppRoutes.FEED];

export const isPublicRoute = (path: string) => {
  return publicRoutes.includes(path as AppRoutes);
};

export const isPrivateRoute = (path: string) => {
  return privateRoutes.includes(path as AppRoutes);
};
