import { useMutation, useQuery } from '@tanstack/react-query';
import { getMyProfile, loginUser } from '../api/auth.api';

export const authQueryKeys = {
  all: ['auth'],
  me: () => [...authQueryKeys.all, 'me'],
};

export function useLoginMutation() {
  return useMutation({
    mutationFn: ({ email, password }) => loginUser(email, password),
    onError: (error) => {
      console.error('Login failed:', error);
    },
  });
}

export function useProfileQuery(enabled = true) {
  return useQuery({
    queryKey: authQueryKeys.me(),
    queryFn: getMyProfile,
    enabled,
    retry: false,
  });
}
