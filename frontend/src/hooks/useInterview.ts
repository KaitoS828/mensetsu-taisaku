"use client";

import { useState, useCallback } from "react";

export interface Message {
  role: "user" | "interviewer";
  content: string;
  timestamp: string;
}

interface InterviewConfig {
  mode: string;
  resume_text?: string;
  cv_text?: string;
  company_info?: string;
  job_type?: string;
}

interface Feedback {
  score: string;
  score_reason: string;
  good_points: string[];
  improvement_points: string[];
  ng_words_detected: string[];
  ng_words_advice: string;
  detailed_advice: {
    category: string;
    current: string;
    improved: string;
    tip: string;
  }[];
  overall_comment: string;
}

export function useInterview() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isFeedbackLoading, setIsFeedbackLoading] = useState(false);
  const [mode, setMode] = useState("normal");

  const startInterview = useCallback(async (config: InterviewConfig) => {
    setIsStarting(true);
    try {
      const res = await fetch("/api/interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      setSessionId(data.session_id);
      setMode(data.mode);
      setMessages([
        {
          role: "interviewer",
          content: data.first_message,
          timestamp: new Date().toISOString(),
        },
      ]);
      return data.session_id;
    } finally {
      setIsStarting(false);
    }
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!sessionId || isLoading) return;

      const userMsg: Message = {
        role: "user",
        content: text,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      try {
        const res = await fetch("/api/interview/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: sessionId,
            message: text,
            history: [],
          }),
        });

        const reader = res.body?.getReader();
        if (!reader) return;

        const decoder = new TextDecoder();
        let aiContent = "";
        let buffer = "";

        setMessages((prev) => [
          ...prev,
          { role: "interviewer", content: "", timestamp: new Date().toISOString() },
        ]);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  aiContent += data.content;
                  setMessages((prev) => {
                    const updated = [...prev];
                    updated[updated.length - 1] = {
                      ...updated[updated.length - 1],
                      content: aiContent,
                    };
                    return updated;
                  });
                }
              } catch {
                // skip
              }
            }
          }
        }
      } finally {
        setIsLoading(false);
      }
    },
    [sessionId, isLoading]
  );

  const endInterview = useCallback(async () => {
    if (!sessionId) return;
    await fetch("/api/interview/end", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId }),
    });
  }, [sessionId]);

  const getFeedback = useCallback(async () => {
    if (!sessionId) return;
    setIsFeedbackLoading(true);
    try {
      const res = await fetch("/api/interview/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          messages,
          mode,
        }),
      });
      const data = await res.json();
      setFeedback(data);
      return data;
    } finally {
      setIsFeedbackLoading(false);
    }
  }, [sessionId, messages, mode]);

  return {
    sessionId,
    messages,
    isLoading,
    isStarting,
    feedback,
    isFeedbackLoading,
    mode,
    startInterview,
    sendMessage,
    endInterview,
    getFeedback,
    setFeedback,
  };
}
