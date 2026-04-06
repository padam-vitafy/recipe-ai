import { useEffect, useState } from 'react';
import { useChatInfoQuery, useChatMessageMutation, useChatScanMutation } from '../services/chat.service';

export function useCustomerChat(restaurantId) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatInfoQuery = useChatInfoQuery(restaurantId);
  const chatMutation = useChatMessageMutation();
  const scanMutation = useChatScanMutation();
  const restaurantInfo = chatInfoQuery.data || null;
  const error = chatInfoQuery.error?.message || chatMutation.error?.message || null;

  useEffect(() => {
    if (restaurantInfo) {
      setMessages((prev) => {
        if (prev.length > 0) return prev;
        return [
          {
            id: Date.now(),
            type: 'bot',
            text: `Hi! Welcome to ${restaurantInfo.name}. What would you like to know about our menu?`,
          },
        ];
      });
    }
  }, [restaurantInfo]);

  useEffect(() => {
    if (!restaurantId) return;
    const key = `menumind_scan_${restaurantId}`;
    if (sessionStorage.getItem(key)) return;

    const recordScan = async () => {
      try {
        await scanMutation.mutateAsync({ restaurantId });
        sessionStorage.setItem(key, '1');
      } catch (err) {
        // ignore scan failures
      }
    };

    recordScan();
  }, [restaurantId, scanMutation]);

  async function sendMessage(rawText) {
    const text = rawText.trim();
    if (!text || loading) return;

    const userMessage = { id: Date.now(), type: 'user', text };
    const botId = Date.now() + 1;

    setMessages((prev) => [...prev, userMessage, { id: botId, type: 'bot', text: '' }]);
    setLoading(true);

    try {
      await chatMutation.mutateAsync({
        restaurantId,
        message: text,
        onToken: (token) => {
          setMessages((prev) =>
            prev.map((msg) => (msg.id === botId ? { ...msg, text: `${msg.text}${token}` } : msg))
          );
        },
      });
    } catch (err) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === botId
            ? { ...msg, text: 'Sorry, I could not process that request right now.' }
            : msg
        )
      );
    } finally {
      setLoading(false);
    }
  }

  return {
    messages,
    restaurantInfo,
    loading,
    error,
    sendMessage,
  };
}
