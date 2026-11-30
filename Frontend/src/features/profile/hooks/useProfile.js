import { useCallback, useEffect, useState } from "react";
import { followUser, getProfile, unfollowUser } from "../services/profile.api";

function updateMatchingProfile(prev, targetUsername, transform) {
  if (
    prev.username !== targetUsername ||
    prev.status !== "success" ||
    !prev.profile ||
    prev.profile.username !== targetUsername
  ) {
    return prev;
  }
  return {
    ...prev,
    profile: transform(prev.profile),
  };
}

function getProfileErrorMessage(err) {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (!err?.response && (err?.request || err?.code === "ERR_NETWORK")) {
    return "Cannot reach the server. Please try again.";
  }
  return "Something went wrong. Please try again.";
}

export function useProfile(username) {
  const [state, setState] = useState({
    username,
    status: "loading",
    profile: null,
    posts: [],
    error: "",
  });
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => {
    setState({
      username,
      status: "loading",
      profile: null,
      posts: [],
      error: "",
    });
    setReloadTick((tick) => tick + 1);
  }, [username]);

  const handleToggleFollow = useCallback(
    async (shouldFollow) => {
      if (!username) {
        return { success: false, message: "User not found" };
      }

      const targetUsername = username;
      const delta = shouldFollow ? 1 : -1;

      setState((prev) =>
        updateMatchingProfile(prev, targetUsername, (currentProfile) => ({
          ...currentProfile,
          isFollowing: shouldFollow,
          followersCount: Math.max(
            0,
            (currentProfile.followersCount ?? 0) + delta,
          ),
        })),
      );

      try {
        const data = shouldFollow
          ? await followUser(targetUsername)
          : await unfollowUser(targetUsername);

        setState((prev) =>
          updateMatchingProfile(prev, targetUsername, (currentProfile) => ({
            ...currentProfile,
            isFollowing: data.isFollowing,
            followersCount: data.followersCount,
          })),
        );

        return { success: true };
      } catch (err) {
        setState((prev) =>
          updateMatchingProfile(prev, targetUsername, (currentProfile) => ({
            ...currentProfile,
            isFollowing: !shouldFollow,
            followersCount: Math.max(
              0,
              (currentProfile.followersCount ?? 0) - delta,
            ),
          })),
        );

        return { success: false, message: getProfileErrorMessage(err) };
      }
    },
    [username],
  );

  useEffect(() => {
    if (!username) {
      return;
    }

    let ignore = false;

    async function loadProfile() {
      try {
        const data = await getProfile(username);
        if (!ignore) {
          setState({
            username,
            status: "success",
            profile: data.user,
            posts: data.posts ?? [],
            error: "",
          });
        }
      } catch (err) {
        if (ignore) {
          return;
        }
        if (err?.response?.status === 404) {
          setState({
            username,
            status: "notFound",
            profile: null,
            posts: [],
            error: "",
          });
        } else {
          setState({
            username,
            status: "error",
            profile: null,
            posts: [],
            error: getProfileErrorMessage(err),
          });
        }
      }
    }

    loadProfile();

    return () => {
      ignore = true;
    };
  }, [username, reloadTick]);

  if (!username) {
    return {
      status: "notFound",
      profile: null,
      posts: [],
      error: "",
      reload,
      handleToggleFollow,
    };
  }

  const isStaleUsername = state.username !== username;

  return {
    status: isStaleUsername ? "loading" : state.status,
    profile: isStaleUsername ? null : state.profile,
    posts: isStaleUsername ? [] : state.posts,
    error: isStaleUsername ? "" : state.error,
    reload,
    handleToggleFollow,
  };
}
