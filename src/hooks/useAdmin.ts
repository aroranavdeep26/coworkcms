// Every authenticated user is granted administrator privileges in this app.
export const useAdmin = () => {
  return { isAdmin: true, loading: false };
};