
import React, { useState } from 'react';
import {
  MessageCircle,
  Send,
  X,
  Loader2,
  Bot,
  User
} from 'lucide-react';

const API_URL =
  'https://my-life-diaries-ug.onrender.com/api/chat';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export const MLDAICompanion: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: "Hello! I'm MLD AI Companion. I can provide general wellness information and supportive guidance. How can I help you today?"
    }
  ]);

  const sendMessage = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const message = input.trim();

    if (!message || isLoading) return;

    setMessages(current => [
      ...current,
      { role: 'user', text: message }
    ]);

    setInput('');
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'The assistant could not respond.'
        );
      }

      setMessages(current => [
        ...current,
        {
          role: 'assistant',
          text: data.reply
        }
      ]);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'AI assistant is temporarily unavailable.'
      );

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="rounded-3xl border border-[#DCE3DE] bg-white p-5 sm:p-6">

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8EFEA] text-[#145C48]">
            <Bot className="h-6 w-6" />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#13201B]">
              MLD AI Companion
            </h2>

            <p className="text-xs text-[#46564F]">
              Your wellness support assistant
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 rounded-xl bg-[#145C48] px-4 py-2 text-sm text-white hover:bg-[#0F4637]"
        >
          {isOpen ? <X size={18} /> : <MessageCircle size={18} />}
          {isOpen ? 'Close chat' : 'Chat with AI'}
        </button>

      </div>

      {isOpen && (

        <div className="mt-5 overflow-hidden rounded-2xl border border-[#DCE3DE]">

          <div className="max-h-[360px] space-y-3 overflow-y-auto bg-[#F7F9F7] p-4">

            {messages.map((message, index) => (

              <div
                key={index}
                className={`flex items-start gap-2 ${
                  message.role === 'user'
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >

                {message.role === 'assistant' && (
                  <Bot size={22} className="text-[#145C48]" />
                )}

                <p
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                    message.role === 'user'
                      ? 'bg-[#145C48] text-white'
                      : 'border bg-white text-[#13201B]'
                  }`}
                >
                  {message.text}
                </p>

                {message.role === 'user' && (
                  <User size={22} className="text-[#145C48]" />
                )}

              </div>

            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="animate-spin" size={18} />
                MLD AI Companion is thinking...
              </div>
            )}

          </div>

          {error && (
            <p className="bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <form
            onSubmit={sendMessage}
            className="flex gap-2 border-t p-3"
          >

            <input
              value={input}
              onChange={event => setInput(event.target.value)}
              placeholder="Ask your health or wellness question..."
              maxLength={2000}
              disabled={isLoading}
              className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-sm outline-none focus:border-[#145C48]"
            />

            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="rounded-xl bg-[#145C48] px-4 text-white disabled:opacity-50"
            >
              <Send size={18} />
            </button>

          </form>

        </div>

      )}

      <p className="mt-3 text-xs text-gray-500">
        MLD AI Companion provides general wellness information,
        not medical diagnosis or treatment. For urgent symptoms,
        contact a healthcare professional. Do not enter private
        patient records or personal medical information.
      </p>

    </section>
  );
};
