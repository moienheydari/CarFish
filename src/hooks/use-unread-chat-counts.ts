"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRealtimeChannel } from "@/hooks/use-realtime-channel";
import { createClient } from "@/lib/supabase/browser";
import type { RealtimeChannel } from "@supabase/supabase-js";
import type { Chat } from "@/types/database";

const READ_EVENT = "chat-read";

type ChatReadWindow = {
  previousReadAt: string | null;
  readAt: string;
  unreadCount: number;
};

export async function markChatRead(chatId: string) {
  const { data, error } = await createClient().rpc("mark_chat_read", {
    p_chat_id: chatId,
  });
  if (error) {
    console.error("Could not mark chat as read.", {
      chatId,
      code: error.code,
      message: error.message,
    });
    return undefined;
  }
  const readState = Array.isArray(data)
    ? (data[0] as {
      previous_read_at: string | null;
      read_at: string;
      unread_count: number | string;
    } | undefined)
    : undefined;
  if (!readState) {
    console.error("Could not read the chat read marker after updating it.", {
      chatId,
    });
    return undefined;
  }
  window.dispatchEvent(new CustomEvent(READ_EVENT, { detail: chatId }));
  return {
    previousReadAt: readState.previous_read_at,
    readAt: readState.read_at,
    unreadCount: Number(readState.unread_count),
  } satisfies ChatReadWindow;
}

export function useUnreadChatCounts(
  chats: Chat[],
  currentUserId: string,
  onNewUnread?: (chatId: string) => void,
) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const loadIdRef = useRef(0);
  const activityVersionsRef = useRef<Record<string, number>>({});
  const chatIdsKey = chats.map((chat) => chat.id).join(",");
  const chatIds = useMemo(
    () => (chatIdsKey ? chatIdsKey.split(",") : []),
    [chatIdsKey],
  );
  const chatIdSet = useMemo(() => new Set(chatIds), [chatIds]);
  const chatIdSetRef = useRef(chatIdSet);
  const onNewUnreadRef = useRef(onNewUnread);
  useEffect(() => {
    chatIdSetRef.current = new Set(chatIdsKey ? chatIdsKey.split(",") : []);
  }, [chatIdsKey]);
  useEffect(() => {
    onNewUnreadRef.current = onNewUnread;
  }, [onNewUnread]);

  const loadCounts = useCallback(async () => {
    const loadId = ++loadIdRef.current;
    const activityVersionsAtStart = { ...activityVersionsRef.current };
    if (!chatIds.length) {
      setCounts({});
      return;
    }
    const { data, error } = await createClient().rpc("get_unread_chat_counts", {
      p_chat_ids: chatIds,
    });
    if (error) {
      console.error("Could not load unread chat counts.", {
        code: error.code,
        message: error.message,
      });
      return;
    }
    if (loadId !== loadIdRef.current) return;

    const nextCounts = Object.fromEntries(
      ((data ?? []) as { chat_id: string; unread_count: number | string }[]).map(
        (entry) => [entry.chat_id, Number(entry.unread_count)],
      ),
    );
    setCounts((current) =>
      Object.fromEntries(
        chatIds.map((chatId) => [
          chatId,
          activityVersionsRef.current[chatId] !== activityVersionsAtStart[chatId]
            ? current[chatId] ?? 0
            : nextCounts[chatId] ?? 0,
        ]),
      ),
    );
  }, [chatIds]);

  const configure = useCallback(
    (channel: RealtimeChannel) =>
      channel
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "messages" },
          (payload) => {
            const chatId = payload.new.chat_id as string;
            if (
              !chatIdSetRef.current.has(chatId) ||
              payload.new.sender_id === currentUserId
            )
              return;
            activityVersionsRef.current[chatId] =
              (activityVersionsRef.current[chatId] ?? 0) + 1;
            setCounts((old) => ({
              ...old,
              [chatId]: (old[chatId] ?? 0) + 1,
            }));
            onNewUnreadRef.current?.(chatId);
          },
        ),
    [currentUserId],
  );

  useRealtimeChannel(`unread-chats-${currentUserId}`, configure, (status) => {
    if (status === "SUBSCRIBED") void loadCounts();
  });

  useEffect(() => {
    queueMicrotask(() => void loadCounts());

    function handleRead(event: Event) {
      const chatId = (event as CustomEvent<string>).detail;
      if (chatIdSet.has(chatId)) {
        activityVersionsRef.current[chatId] =
          (activityVersionsRef.current[chatId] ?? 0) + 1;
        setCounts((old) => ({ ...old, [chatId]: 0 }));
      }
    }
    window.addEventListener(READ_EVENT, handleRead);

    return () => {
      window.removeEventListener(READ_EVENT, handleRead);
    };
  }, [chatIdSet, currentUserId, loadCounts]);

  return counts;
}
