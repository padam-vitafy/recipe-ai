import { API_ROUTES } from '../constants/api.constants';
import apiService, { API_BASE } from '../lib/api-service';
import { getAuthToken } from '../utils/auth-token';

export async function getChatInfo(restaurantId) {
  const response = await apiService.get(API_ROUTES.chat.info(restaurantId));
  return response.data;
}

export async function streamChatMessage(restaurantId, message, onToken) {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE}${API_ROUTES.chat.send(restaurantId)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    let errorText = 'Request failed';
    try {
      const data = await response.json();
      errorText = data?.detail || data?.message || errorText;
    } catch {
      // keep default error text
    }
    throw new Error(errorText);
  }

  if (!response.body) {
    throw new Error('Streaming response not available');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let fullText = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split('\n\n');
    buffer = events.pop() || '';

    for (const eventChunk of events) {
      const line = eventChunk
        .split('\n')
        .find((entry) => entry.startsWith('data:'));

      if (!line) continue;
      const tokenText = line.replace(/^data:\s?/, '');
      fullText += tokenText;
      onToken(tokenText);
    }
  }

  return fullText;
}

export async function recordChatScan(restaurantId) {
  const response = await apiService.post(API_ROUTES.chat.scan(restaurantId));
  return response.data;
}
