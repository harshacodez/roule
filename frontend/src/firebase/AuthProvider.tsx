import {
  useEffect,
  useState,
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import type { User } from "firebase/auth";
import LoadingScreen from "../components/LoadingScreen";

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    async function initAuth() {
      try {
        const [{ onAuthStateChanged }, { auth }, { signInAnon }] = await Promise.all([
          import("firebase/auth"),
          import("./firebase"),
          import("./authMethods"),
        ]);

        unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          if (firebaseUser) {
            setUser(firebaseUser);
            setLoading(false);
          } else {
            try {
              const anonUser = await signInAnon();
              setUser(anonUser.user);
            } catch (error) {
              console.error("Anonymous sign-in failed", error);
            } finally {
              setLoading(false);
            }
          }
        });
      } catch (error) {
        console.error("Failed to initialize Firebase auth", error);
        setLoading(false);
      }
    }

    void initAuth();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const contextValue = useMemo(() => ({ user, loading }), [user, loading]);

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
};
