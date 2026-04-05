import { useMutation, useQuery } from '@tanstack/react-query';
import { getChatInfo, streamChatMessage } from '../api/chat.api';

export const chatQueryKeys = {
  all: ['chat'],
  info: (restaurantId) => [...chatQueryKeys.all, 'info', restaurantId],
};

export function useChatInfoQuery(restaurantId) {
  return useQuery({
    queryKey: chatQueryKeys.info(restaurantId),
    queryFn: () => getChatInfo(restaurantId),
    enabled: Boolean(restaurantId),
    staleTime: 30_000,
  });
}

export function useChatMessageMutation() {
  return useMutation({
    mutationFn: ({ restaurantId, message, onToken }) =>
      streamChatMessage(restaurantId, message, onToken),
    onError: (error) => {
      console.error('Send chat message failed:', error);
    },
  });
}
