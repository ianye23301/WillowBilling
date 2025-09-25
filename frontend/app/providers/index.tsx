"use client"
import { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { User } from '@/constants/types';
import { createClient } from '@/utils/supabase/database';
import { createClient as createClientAuth } from '@/utils/supabase/client';

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
}

export const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUserData() {
      const supabase = createClient();
      const supabaseAuth = createClientAuth();

      try {
        const { data: authData, error: authError } = await supabaseAuth.auth.getUser();

        if (authError) throw authError;

        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('email', authData.user.email)
          .single<User>();

        if (userError) throw userError;

        setUser(userData);
      } catch (error) {
        console.error('Error fetching user data:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    fetchUserData();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, loading }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
