import { useCallback, useEffect, useRef, useState } from "react";
import {
  addComment,
  deleteComment,
  getComments,
} from "../services/post.api";

function normalizeCount(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }
  return Math.floor(parsed);
}

function appendComments(prev, incoming) {
  if (!Array.isArray(incoming) || incoming.length === 0) {
    return prev;
  }
  const existingIds = new Set(prev.map((item) => item?._id));
  const uniqueIncoming = [];
  for (const item of incoming) {
    if (!item || existingIds.has(item._id)) {
      continue;
    }
    existingIds.add(item._id);
    uniqueIncoming.push(item);
  }
  if (uniqueIncoming.length === 0) {
    return prev;
  }
  return [...prev, ...uniqueIncoming];
}

function prependComment(prev, comment) {
  if (!comment) {
    return prev;
  }
  if (prev.some((item) => item?._id === comment._id)) {
    return prev;
  }
  return [comment, ...prev];
}

function removeCommentById(prev, commentId) {
  const next = prev.filter((item) => item?._id !== commentId);
  return next.length === prev.length ? prev : next;
}

function getCommentErrorMessage(err) {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (!err?.response && (err?.request || err?.code === "ERR_NETWORK")) {
    return "Cannot reach the server. Please try again.";
  }
  return "Something went wrong. Please try again.";
}

export const useComments = (postId, initialCount = 0) => {
  const [count, setCount] = useState(() => normalizeCount(initialCount));
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("idle");
  const [comments, setComments] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [error, setError] = useState("");
  const [loadMoreError, setLoadMoreError] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState("");

  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const fetchingFirstPageRef = useRef(false);
  const inFlightLoadMoreRef = useRef(false);
  const inFlightSubmitRef = useRef(false);
  const inFlightDeleteIdsRef = useRef(new Set());

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchFirstPage = useCallback(async () => {
    if (!postId || fetchingFirstPageRef.current) {
      return;
    }

    fetchingFirstPageRef.current = true;
    requestIdRef.current += 1;
    const requestId = requestIdRef.current;

    setStatus("loading");
    setError("");
    setLoadMoreError("");

    try {
      const data = await getComments(postId);

      if (!mountedRef.current || requestIdRef.current !== requestId) {
        return;
      }

      const incoming = Array.isArray(data?.comments) ? data.comments : [];
      setComments(appendComments([], incoming));
      setNextCursor(data?.nextCursor ?? null);
      setStatus("success");
    } catch (err) {
      if (!mountedRef.current || requestIdRef.current !== requestId) {
        return;
      }

      setError(getCommentErrorMessage(err));
      setStatus("error");
    } finally {
      fetchingFirstPageRef.current = false;
    }
  }, [postId]);

  const openComments = useCallback(() => {
    setOpen(true);
    if (status === "idle" && !fetchingFirstPageRef.current) {
      fetchFirstPage();
    }
  }, [status, fetchFirstPage]);

  const closeComments = useCallback(() => {
    setOpen(false);
  }, []);

  const retry = useCallback(() => {
    if (status !== "error" || fetchingFirstPageRef.current) {
      return;
    }
    fetchFirstPage();
  }, [status, fetchFirstPage]);

  const loadMore = useCallback(async () => {
    if (!postId || nextCursor === null || inFlightLoadMoreRef.current) {
      return { success: false, ignored: true };
    }

    inFlightLoadMoreRef.current = true;
    const requestId = requestIdRef.current;
    setLoadingMore(true);
    setLoadMoreError("");

    try {
      const data = await getComments(postId, { cursor: nextCursor });

      if (!mountedRef.current || requestIdRef.current !== requestId) {
        return { success: false, ignored: true };
      }

      const incoming = Array.isArray(data?.comments) ? data.comments : [];
      setComments((prev) => appendComments(prev, incoming));
      setNextCursor(data?.nextCursor ?? null);

      return { success: true };
    } catch (err) {
      if (!mountedRef.current || requestIdRef.current !== requestId) {
        return { success: false, ignored: true };
      }

      const message = getCommentErrorMessage(err);
      setLoadMoreError(message);
      return { success: false, message };
    } finally {
      inFlightLoadMoreRef.current = false;
      if (mountedRef.current) {
        setLoadingMore(false);
      }
    }
  }, [postId, nextCursor]);

  const submit = useCallback(async () => {
    const trimmed = text.trim();
    if (
      !postId ||
      trimmed.length === 0 ||
      trimmed.length > 300 ||
      inFlightSubmitRef.current
    ) {
      return { success: false, ignored: true };
    }

    inFlightSubmitRef.current = true;
    setPosting(true);
    setPostError("");

    try {
      const data = await addComment(postId, trimmed);
      if (!mountedRef.current) {
        return { success: false, ignored: true };
      }

      if (data?.comment) {
        setComments((prev) => prependComment(prev, data.comment));
      }
      if (typeof data?.commentsCount === "number") {
        setCount(normalizeCount(data.commentsCount));
      } else {
        setCount((prev) => prev + 1);
      }
      setText("");

      return { success: true };
    } catch (err) {
      if (!mountedRef.current) {
        return { success: false, ignored: true };
      }

      const message = getCommentErrorMessage(err);
      setPostError(message);
      return { success: false, message };
    } finally {
      inFlightSubmitRef.current = false;
      if (mountedRef.current) {
        setPosting(false);
      }
    }
  }, [postId, text]);

  const remove = useCallback(
    async (commentId) => {
      if (
        !postId ||
        !commentId ||
        inFlightDeleteIdsRef.current.has(commentId)
      ) {
        return { success: false, ignored: true };
      }

      inFlightDeleteIdsRef.current.add(commentId);

      try {
        const data = await deleteComment(postId, commentId);
        if (!mountedRef.current) {
          return { success: false, ignored: true };
        }

        setComments((prev) => removeCommentById(prev, commentId));
        if (typeof data?.commentsCount === "number") {
          setCount(normalizeCount(data.commentsCount));
        } else {
          setCount((prev) => Math.max(0, prev - 1));
        }

        return { success: true };
      } catch (err) {
        if (!mountedRef.current) {
          return { success: false, ignored: true };
        }

        if (err?.response?.status === 404) {
          setComments((prev) => removeCommentById(prev, commentId));
          setCount((prev) => Math.max(0, prev - 1));
          return { success: true };
        }

        return { success: false, message: getCommentErrorMessage(err) };
      } finally {
        inFlightDeleteIdsRef.current.delete(commentId);
      }
    },
    [postId],
  );

  return {
    count,
    open,
    status,
    comments,
    nextCursor,
    error,
    loadMoreError,
    loadingMore,
    text,
    setText,
    posting,
    postError,
    openComments,
    closeComments,
    retry,
    loadMore,
    submit,
    remove,
  };
};
