// This is a wrapper around the auth context for easier access
import { useAuth as useAuthFromContext } from '@/lib/auth';

export function useAuth() {
  return useAuthFromContext();
}
