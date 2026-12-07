'use client';

import { useState, useRef, useEffect } from 'react';
import type { AxiosError } from 'axios';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  Send,
  X,
} from 'lucide-react';
import api from '@/config/axios';
import { toast } from 'sonner';
import { cn } from '@/config/utils';
import { AGENT_STATE_META, type AgentSessionState } from '@/config/state-machines';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from '@/components/ui/dialog';

type SpeechRecognitionErrorEventLike = {
  error: string;
};

type SpeechRecognitionAlternativeLike = {
  transcript: string;
};

type SpeechRecognitionResultLike = ArrayLike<SpeechRecognitionAlternativeLike>;

type SpeechRecognitionEventLike = {
  results: ArrayLike<SpeechRecognitionResultLike>;
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionConstructorLike = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructorLike;
    webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
  }
}

type HistoryEntry = {
  id: string;
  prompt: string;
  status: 'success' | 'error';
  reply: string;
};

export function AssistantPanel() {
  const [prompt, setPrompt] = useState('');
  const [agentState, setAgentState] = useState<AgentSessionState>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [isOpen, setIsOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const resetTimerRef = useRef<NodeJS.Timeout | null>(null);

  const isLoading = agentState === 'processing';
  const isListening = agentState === 'listening';

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-assistant', handleOpen);
    return () => window.removeEventListener('open-assistant', handleOpen);
  }, []);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const handleSubmit = async (e?: React.FormEvent, overridePrompt?: string) => {
    if (e) e.preventDefault();
    const activePrompt = (overridePrompt ?? prompt).trim();

    if (!activePrompt || agentState === 'processing') {
      return;
    }

    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    setAgentState('processing');
    setStatusMessage('');

    try {
      const response = await api.post('/campaigns/ai/agent/contacts/', { prompt: activePrompt });
      const msg = response.data.message || 'Action completed.';
      toast.success(msg);
      setPrompt('');
      setAgentState('success');
      setStatusMessage(msg);
      setHistory((prev) => [
        { id: `${Date.now()}`, prompt: activePrompt, status: 'success', reply: msg },
        ...prev,
      ]);
      window.dispatchEvent(new CustomEvent('agent-action-completed', { detail: response.data }));
      resetTimerRef.current = setTimeout(() => {
        setAgentState('idle');
        setStatusMessage('');
      }, 3000);
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ error?: string }>;
      const errMsg =
        axiosError.response?.data?.error ||
        'The assistant could not complete that request. Check your wording and try again.';
      toast.error(errMsg);
      setAgentState('error');
      setStatusMessage(errMsg);
      setHistory((prev) => [
        { id: `${Date.now()}`, prompt: activePrompt, status: 'error', reply: errMsg },
        ...prev,
      ]);
      resetTimerRef.current = setTimeout(() => {
        setAgentState('idle');
        setStatusMessage('');
      }, 4000);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    setAgentState((prev) => (prev === 'listening' ? 'idle' : prev));
  };

  const startListening = () => {
    if (!window.webkitSpeechRecognition && !window.SpeechRecognition) {
      toast.error('Voice input is not supported in this browser.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Voice input is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setAgentState('listening');
      toast.info('Listening…');
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      setAgentState((prev) => (prev === 'listening' ? 'idle' : prev));
      if (event.error !== 'no-speech') {
        toast.error(`Voice input error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setAgentState((prev) => (prev === 'listening' ? 'idle' : prev));
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let fullTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        fullTranscript += event.results[i][0].transcript;
      }

      if (fullTranscript) {
        setPrompt(fullTranscript);

        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
        }

        silenceTimerRef.current = setTimeout(() => {
          stopListening();
          if (fullTranscript.trim()) {
            void handleSubmit(undefined, fullTranscript);
          }
        }, 5000);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (err) {
      console.error('Failed to start recognition:', err);
      toast.error('Could not start the microphone. Check your browser permissions.');
      setAgentState('idle');
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-card text-card-foreground shadow-xl focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-border p-5">
            <div className="min-w-0 space-y-1">
              <DialogTitle className="flex items-center gap-2 text-xl font-semibold text-foreground">
                <Bot className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                <span>Assistant</span>
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                Ask in plain words, e.g. &ldquo;Add jane@example.com to my newsletter list&rdquo;.
              </DialogDescription>
            </div>
            <DialogPrimitive.Close asChild>
              <Button variant="ghost" size="sm" aria-label="Close assistant">
                <X className="h-4 w-4" aria-hidden="true" />
                <span>Close</span>
              </Button>
            </DialogPrimitive.Close>
          </div>

          {/* Messages area */}
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {agentState !== 'idle' && (
              <div role="status" aria-live="polite">
                <Badge variant={AGENT_STATE_META[agentState].variant} className="gap-1.5">
                  {agentState === 'success' && <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                  {agentState === 'error' && <AlertCircle className="h-4 w-4" aria-hidden="true" />}
                  {agentState === 'processing' && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>{statusMessage || AGENT_STATE_META[agentState].label}</span>
                </Badge>
              </div>
            )}

            {history.length === 0 ? (
              <div className="space-y-3 rounded-lg border border-border bg-background p-4">
                <p className="text-base font-semibold text-foreground">Examples you can try</p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>
                    <button
                      type="button"
                      onClick={() => setPrompt('Add alex@example.com to my newsletter list')}
                      className="text-left text-primary underline underline-offset-4 hover:text-primary/80"
                    >
                      &ldquo;Add alex@example.com to my newsletter list&rdquo;
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setPrompt('Create a new contact list called Monthly Readers')}
                      className="text-left text-primary underline underline-offset-4 hover:text-primary/80"
                    >
                      &ldquo;Create a new contact list called Monthly Readers&rdquo;
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="space-y-2 rounded-lg border border-border bg-background p-4"
                  >
                    <p className="text-sm font-semibold text-foreground">{item.prompt}</p>
                    <p
                      className={cn(
                        'flex items-start gap-2 text-sm',
                        item.status === 'success' ? 'text-success' : 'text-destructive'
                      )}
                    >
                      {item.status === 'success' ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{item.reply}</span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form footer */}
          <form onSubmit={handleSubmit} className="space-y-3 border-t border-border p-5">
            <div className="space-y-2">
              <Label htmlFor="assistant-prompt">What would you like to do?</Label>
              <Textarea
                id="assistant-prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Type your instruction here…"
                disabled={isLoading}
                rows={3}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSubmit();
                  }
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant={isListening ? 'destructive' : 'outline'}
                onClick={toggleListening}
                disabled={isLoading}
                aria-pressed={isListening}
              >
                {isListening ? (
                  <>
                    <MicOff className="h-4 w-4" aria-hidden="true" />
                    <span>Stop voice</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    <span>Voice input</span>
                  </>
                )}
              </Button>

              <Button type="submit" disabled={isLoading || !prompt.trim()}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Sending…</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Send</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
