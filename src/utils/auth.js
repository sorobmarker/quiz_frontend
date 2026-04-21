export const decodeToken = (token) => {
  if (!token) {
    return null;
  }

  try {
    const [, payload] = token.split(".");
    return JSON.parse(window.atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return null;
  }
};

export const getDashboardRoute = (role) => (role === "admin" ? "/admin" : "/dashboard");
