import { useCallback, useEffect, useRef, useState } from "react";
import { followUser, unfollowUser } from "../../profile/services/profile.api";
import { searchUsers } from "../services/search.api";

const DEBOUNCE_MS = 300;
const EMPTY_USERS = [];

function getSearchErrorMessage(err) {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (!err?.response && (err?.request || err?.code === "ERR_NETWORK")) {
    return "Cannot reach the server. Please try again.";
  }
  return "Something went wrong. Please try again.";
}

function updateUserFollowInList(prev, username, isFollowing) {
  if (!prev || !Array.isArray(prev.users)) {
    return prev;
  }
  let changed = false;
  const nextUsers = prev.users.map((entry) => {
    if (!entry || entry.username !== username) {
      return entry;
    }
    changed = true;
    return {
      ...entry,
      isFollowing,
    };
  });
  return changed ? { ...prev, users: nextUsers } : prev;
}

export function useUserSearch() {
  const [query, setQueryState] = useState("");
  const [state, setState] = useState({
    status: "idle",
    users: EMPTY_USERS,
    error: "",
  });
  const [retryTick, setRetryTick] = useState(0);

  const trimmedQuery = query.trim();
  const latestCommittedQueryRef = useRef("");
  const prevTrimmedQueryRef = useRef("");
  const inFlightFollowsRef = useRef(new Set());

  const setQuery = useCallback((nextValue) => {
    const nextQuery = String(nextValue ?? "");
    setQueryState(nextQuery);

    if (nextQuery.trim().length === 0) {
      latestCommittedQueryRef.current = "";
      setState((prev) =>
        prev.status === "idle" &&
        prev.users.length === 0 &&
        prev.error === ""
          ? prev
          : { status: "idle", users: EMPTY_USERS, error: "" },
      );
    }
  }, []);

  const retry = useCallback(() => {
    if (trimmedQuery.length === 0) {
      return;
    }
    setRetryTick((tick) => tick + 1);
  }, [trimmedQuery]);

  useEffect(() => {
    if (!trimmedQuery) {
      prevTrimmedQueryRef.current = "";
      latestCommittedQueryRef.current = "";
      return undefined;
    }

    let ignore = false;
    const isRetry =
      trimmedQuery === prevTrimmedQueryRef.current && retryTick > 0;
    prevTrimmedQueryRef.current = trimmedQuery;
    const activeQuery = trimmedQuery;
    const delayMs = isRetry ? 0 : DEBOUNCE_MS;

    const timerId = setTimeout(async () => {
      if (ignore) {
        return;
      }

      latestCommittedQueryRef.current = activeQuery;
      setState((prev) => ({
        ...prev,
        status: "loading",
        error: "",
      }));

      try {
        const data = await searchUsers(activeQuery);
        if (ignore || latestCommittedQueryRef.current !== activeQuery) {
          return;
        }
        setState({
          status: "success",
          users: Array.isArray(data?.users) ? data.users : EMPTY_USERS,
          error: "",
        });
      } catch (err) {
        if (ignore || latestCommittedQueryRef.current !== activeQuery) {
          return;
        }
        setState({
          status: "error",
          users: EMPTY_USERS,
          error: getSearchErrorMessage(err),
        });
      }
    }, delayMs);

    return () => {
      ignore = true;
      clearTimeout(timerId);
    };
  }, [trimmedQuery, retryTick]);

  const handleToggleFollow = useCallback(async (username, shouldFollow) => {
    if (!username || inFlightFollowsRef.current.has(username)) {
      return { success: false, ignored: true };
    }

    inFlightFollowsRef.current.add(username);

    setState((prev) =>
      updateUserFollowInList(prev, username, shouldFollow),
    );

    try {
      const data = shouldFollow
        ? await followUser(username)
        : await unfollowUser(username);

      setState((prev) =>
        updateUserFollowInList(prev, username, data.isFollowing),
      );

      return { success: true };
    } catch (err) {
      setState((prev) =>
        updateUserFollowInList(prev, username, !shouldFollow),
      );

      return { success: false, message: getSearchErrorMessage(err) };
    } finally {
      inFlightFollowsRef.current.delete(username);
    }
  }, []);

  const isBlank = trimmedQuery.length === 0;

  return {
    query,
    setQuery,
    status: isBlank ? "idle" : state.status,
    users: isBlank ? EMPTY_USERS : state.users,
    error: isBlank ? "" : state.error,
    retry,
    handleToggleFollow,
  };
}
