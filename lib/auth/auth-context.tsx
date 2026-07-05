'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase, Profile, Client, Agent } from '@/lib/supabase/client';

type UserRole = 'client' | 'agent' | 'agency_admin';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  client: Client | null;
  agent: Agent | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, userData: { firstName: string; lastName: string; role: UserRole }) => Promise<{ error: AuthError | null }>;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [agent, setAgent] = useState<Agent | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (profileData) {
      setProfile(profileData as Profile);

      if (profileData.role === 'client') {
        const { data: clientData } = await supabase
          .from('clients')
          .select('*, profile:profiles(*), agent:agents(*, profile:profiles(*), agency:agencies(*))')
          .eq('profile_id', userId)
          .maybeSingle();
        setClient(clientData as Client);

        const { data: agentData } = await supabase
          .from('agents')
          .select('*, profile:profiles(*), agency:agencies(*)')
          .eq('profile_id', userId)
          .maybeSingle();
        setAgent(agentData as Agent);
      } else if (profileData.role === 'agent' || profileData.role === 'agency_admin') {
        const { data: agentData } = await supabase
          .from('agents')
          .select('*, profile:profiles(*), agency:agencies(*)')
          .eq('profile_id', userId)
          .maybeSingle();
        setAgent(agentData as Agent);
      }
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  };

  useEffect(() => {
    const getInitialSession = async () => {
      const { data: { session: initialSession } } = await supabase.auth.getSession();
      setSession(initialSession);
      setUser(initialSession?.user ?? null);

      if (initialSession?.user) {
        await fetchProfile(initialSession.user.id);
      }
      setLoading(false);
    };

    getInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);

      if (event === 'SIGNED_IN' && newSession?.user) {
        await fetchProfile(newSession.user.id);
      } else if (event === 'SIGNED_OUT') {
        setProfile(null);
        setClient(null);
        setAgent(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (email: string, password: string, userData: { firstName: string; lastName: string; role: UserRole }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: userData.firstName,
          last_name: userData.lastName,
          role: userData.role,
        },
      },
    });

    if (!error && data.user) {
      // Create profile
      await supabase.from('profiles').insert({
        id: data.user.id,
        email,
        first_name: userData.firstName,
        last_name: userData.lastName,
        role: userData.role,
      });

      if (userData.role === 'client') {
        await supabase.from('clients').insert({ profile_id: data.user.id });
      } else if (userData.role === 'agent') {
        await supabase.from('agents').insert({ profile_id: data.user.id });
      }
    }

    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setClient(null);
    setAgent(null);
    setUser(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        client,
        agent,
        session,
        loading,
        signUp,
        signIn,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
