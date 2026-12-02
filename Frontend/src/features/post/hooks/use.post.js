import { useCallback, useContext, useRef } from "react";
import { createPost, deletePost, getFeed, likePost, unlikePost } from "../services/post.api";
import { followUser, unfollowUser } from "../../profile/services/profile.api";
import { PostContext } from "../post.context";

function updatePostInFeed(prev, postId, transform) {
  if (!prev) {
    return prev;
  }
  let changed = false;
  const next = prev.map((item) => {
    if (item._id !== postId) {
      return item;
    }
    changed = true;
    return transform(item);
  });
  return changed ? next : prev;
}

function updateAuthorFollowInFeed(prev, username, isFollowing) {
  if (!prev) {
    return prev;
  }
  let changed = false;
  const next = prev.map((item) => {
    if (!item.user || item.user.username !== username) {
      return item;
    }
    changed = true;
    return {
      ...item,
      user: {
        ...item.user,
        isFollowing,
      },
    };
  });
  return changed ? next : prev;
}

function appendPostsToFeed(prev, incomingPosts) {
  if (!Array.isArray(incomingPosts) || incomingPosts.length === 0) {
    return prev;
  }
  const existingIds = new Set((prev ?? []).map((item) => item?._id));
  const uniqueIncoming = [];
  for (const item of incomingPosts) {
    if (!item || existingIds.has(item._id)) {
      continue;
    }
    existingIds.add(item._id);
    uniqueIncoming.push(item);
  }
  if (uniqueIncoming.length === 0) {
    return prev;
  }
  return prev ? [...prev, ...uniqueIncoming] : uniqueIncoming;
}

function removePostFromFeed(prev, postId) {
  if (!prev) {
    return prev;
  }
  const next = prev.filter((item) => item?._id !== postId);
  return next.length === prev.length ? prev : next;
}

function getPostErrorMessage(err) {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (!err?.response && (err?.request || err?.code === "ERR_NETWORK")) {
    return "Cannot reach the server. Please try again.";
  }
  return "Something went wrong. Please try again.";
}

export const usePost = () => {
  const context = useContext(PostContext);

  const { loading, setloading, post, setpost, feed, setFeed } = context;
  const inFlightFollowsRef = useRef(new Set());
  const feedGenerationRef = useRef(0);
  const loadingMoreRef = useRef(false);
  const inFlightDeletesRef = useRef(new Set());

  const runPostAction = useCallback(
    async (requestFn, onSuccess) => {
      setloading(true);
      try {
        const data = await requestFn();
        onSuccess(data);
        return { success: true };
      } catch (err) {
        return { success: false, message: getPostErrorMessage(err) };
      } finally {
        setloading(false);
      }
    },
    [setloading],
  );

  const handleGetFeed = useCallback(async () => {
    feedGenerationRef.current += 1;
    let pagingInfo = null;
    const result = await runPostAction(
      () => getFeed(),
      (data) => {
        pagingInfo = {
          mode: data.mode,
          nextCursor: data.nextCursor ?? null,
        };
        setFeed(data.posts);
      },
    );

    if (!result.success) {
      return result;
    }

    return {
      ...result,
      mode: pagingInfo?.mode,
      nextCursor: pagingInfo?.nextCursor ?? null,
    };
  }, [runPostAction, setFeed]);

  const handleLoadMore = useCallback(
    async (mode, cursor) => {
      if (loadingMoreRef.current) {
        return { success: false, ignored: true };
      }

      loadingMoreRef.current = true;
      const startGeneration = feedGenerationRef.current;

      try {
        const data = await getFeed({ mode, cursor });

        if (feedGenerationRef.current !== startGeneration) {
          return { success: false, ignored: true };
        }

        const nextPosts = Array.isArray(data?.posts) ? data.posts : [];
        setFeed((prev) => appendPostsToFeed(prev, nextPosts));

        return {
          success: true,
          mode: data?.mode ?? mode,
          nextCursor: data?.nextCursor ?? null,
        };
      } catch (err) {
        if (feedGenerationRef.current !== startGeneration) {
          return { success: false, ignored: true };
        }

        return { success: false, message: getPostErrorMessage(err) };
      } finally {
        loadingMoreRef.current = false;
      }
    },
    [setFeed],
  );

  const handleCreatePost = (imageFile, caption) =>
    runPostAction(
      () => createPost(imageFile, caption),
      (data) => setpost(data.post),
    );

  const handleToggleLike = useCallback(
    async (postId, shouldLike) => {
      const delta = shouldLike ? 1 : -1;

      setFeed((prev) =>
        updatePostInFeed(prev, postId, (item) => ({
          ...item,
          isLiked: shouldLike,
          likesCount: Math.max(0, (item.likesCount ?? 0) + delta),
        })),
      );

      try {
        const data = shouldLike
          ? await likePost(postId)
          : await unlikePost(postId);

        setFeed((prev) =>
          updatePostInFeed(prev, postId, (item) => ({
            ...item,
            isLiked: data.liked,
            likesCount: data.likesCount,
          })),
        );

        return { success: true };
      } catch (err) {
        setFeed((prev) =>
          updatePostInFeed(prev, postId, (item) => ({
            ...item,
            isLiked: !shouldLike,
            likesCount: Math.max(0, (item.likesCount ?? 0) - delta),
          })),
        );

        return { success: false, message: getPostErrorMessage(err) };
      }
    },
    [setFeed],
  );

  const handleToggleFollow = useCallback(
    async (username, shouldFollow) => {
      if (!username || inFlightFollowsRef.current.has(username)) {
        return { success: false, ignored: true };
      }

      inFlightFollowsRef.current.add(username);

      setFeed((prev) =>
        updateAuthorFollowInFeed(prev, username, shouldFollow),
      );

      try {
        const data = shouldFollow
          ? await followUser(username)
          : await unfollowUser(username);

        setFeed((prev) =>
          updateAuthorFollowInFeed(prev, username, data.isFollowing),
        );

        return { success: true };
      } catch (err) {
        setFeed((prev) =>
          updateAuthorFollowInFeed(prev, username, !shouldFollow),
        );

        return { success: false, message: getPostErrorMessage(err) };
      } finally {
        inFlightFollowsRef.current.delete(username);
      }
    },
    [setFeed],
  );

  const handleDeletePost = useCallback(
    async (postId) => {
      if (!postId || inFlightDeletesRef.current.has(postId)) {
        return { success: false, ignored: true };
      }

      inFlightDeletesRef.current.add(postId);

      try {
        await deletePost(postId);
        setFeed((prev) => removePostFromFeed(prev, postId));
        return { success: true };
      } catch (err) {
        if (err?.response?.status === 404) {
          setFeed((prev) => removePostFromFeed(prev, postId));
          return { success: true };
        }
        return { success: false, message: getPostErrorMessage(err) };
      } finally {
        inFlightDeletesRef.current.delete(postId);
      }
    },
    [setFeed],
  );

  return { loading, feed, post, handleGetFeed ,handleCreatePost, handleToggleLike, handleToggleFollow, handleLoadMore, handleDeletePost};
};
