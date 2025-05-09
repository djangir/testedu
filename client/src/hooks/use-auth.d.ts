declare module '@/hooks/use-auth' {
  export function AuthProvider(props: { children: React.ReactNode }): JSX.Element;
  export function useAuth(): any;
}