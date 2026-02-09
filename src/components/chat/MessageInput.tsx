import { useState, useRef, useEffect } from 'react';
import { useMessagesRealtime } from '../../hooks/useMessagesRealtime';
import { usePresenceTyping } from '../../hooks/usePresenceTyping';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Send } from 'lucide-react';
import { reportAppError } from '../../errors/report';

interface MessageInputProps {
  conversationId: string;
}

export default function MessageInput({ conversationId }: MessageInputProps) {
  const [message, setMessage] = useState('');
  const { sending, sendMessage } = useMessagesRealtime(conversationId);
  const { sendTyping, stopTyping } = usePresenceTyping(conversationId);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sending) return;

    const messageToSend = message.trim();
    setMessage('');
    stopTyping();

    try {
      await sendMessage(messageToSend);
    } catch (error) {
      reportAppError('MESSAGE_SEND_FAILED', error, { conversationId });
      // Restore message on error
      setMessage(messageToSend);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        // Allow new line with Shift+Enter
        return;
      } else {
        // Send message with Enter
        e.preventDefault();
        textareaRef.current?.form?.requestSubmit();
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    
    if (e.target.value.trim()) {
      sendTyping();
    } else {
      stopTyping();
    }
  };

  return (
    <div className="sticky bottom-0 border-t border-slate-200 bg-white/95 p-4 backdrop-blur">
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <div className="flex-1">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Digite sua mensagem... (Enter para enviar, Shift+Enter para nova linha)"
            className="min-h-[42px] max-h-[120px] resize-none rounded-xl border-slate-200 bg-white"
            rows={1}
            disabled={sending}
          />
        </div>
        
        <Button 
          type="submit" 
          disabled={!message.trim() || sending}
          className="h-10 rounded-xl px-4"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
      
      {sending && (
        <div className="mt-1 text-sm text-slate-500">
          Enviando mensagem...
        </div>
      )}
    </div>
  );
}
