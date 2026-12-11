import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import "../style/feed.scss"
import Post from "../components/Post";
import { usePost } from "../hooks/use.post";
import { useAuth } from "../../auth/hooks/useAuth";
import { Button } from "../../../design-system";



const Feed = () => {
  const { user } = useAuth();
  const { feed, handleGetFeed, loading, handleToggleLike, handleToggleFollow, handleLoadMore, handleDeletePost } = usePost()
  const [error, setError] = useState("")
  const [mode, setMode] = useState(null)
  const [nextCursor, setNextCursor] = useState(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadMoreError, setLoadMoreError] = useState("")
  const loadingMoreRef = useRef(false)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const handleRetry = async () => {
    setError("")
    const result = await handleGetFeed()
    if (result.success) {
      setMode(result.mode)
      setNextCursor(result.nextCursor)
    } else {
      setError(result.message)
    }
  }

  useEffect(() => {
    let ignore = false

    async function loadFeed() {
      const result = await handleGetFeed()
      if (ignore) {
        return
      }
      if (result.success) {
        setMode(result.mode)
        setNextCursor(result.nextCursor)
      } else {
        setError(result.message)
      }
    }

    loadFeed()

    return () => {
      ignore = true
    }
  }, [handleGetFeed])

  const handleLoadMoreClick = async () => {
    if (!nextCursor || loadingMore || loadingMoreRef.current) {
      return
    }

    loadingMoreRef.current = true
    setLoadingMore(true)
    setLoadMoreError("")

    try {
      const result = await handleLoadMore(mode, nextCursor)
      if (!mountedRef.current) {
        return
      }
      if (result.success) {
        setMode(result.mode)
        setNextCursor(result.nextCursor)
      } else if (!result.ignored && result.message) {
        setLoadMoreError(result.message)
      }
    } finally {
      loadingMoreRef.current = false
      if (mountedRef.current) {
        setLoadingMore(false)
      }
    }
  }

  if (error) {
    return (
      <div className="ds-feed-page">
        <div className="ds-feed">
          <div className="ds-surface ds-feed-state">
            <p className="ds-feed-error">{error}</p>
            <Button type="button" variant="secondary" onClick={handleRetry}>
              Try again
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (loading || !feed) {
    return (
      <div className="ds-feed-page">
        <div className="ds-feed">
          <div className="ds-feed-loading">
            <p className="ds-feed-muted">Feed is loading....</p>
          </div>
        </div>
      </div>
    )
  }











  return (
    <div className="ds-feed-page">
      <div className="ds-feed">
        {mode === "explore" && (
          <div className="ds-surface ds-feed-explore-note">
            <p>
              {"You're not following anyone with posts yet, so you're seeing posts from everyone. Follow someone to personalize your feed."}
            </p>
            <Link className="ds-feed-inline-link" to="/search">Find people</Link>
          </div>
        )}
        {feed.length === 0 && nextCursor === null ? (
          <div className="ds-surface ds-feed-state">
            <p className="ds-feed-muted">No posts yet</p>
            <Link
              className="ds-btn ds-btn--primary ds-btn--md"
              to="/create-post"
            >
              Create the first post
            </Link>
          </div>
        ) : (
          <>
            {feed.length > 0 && (
              <div className="ds-posts">
                {feed.map(post => {
                  return <Post key={post._id} user={post.user} post={post} onToggleLike={handleToggleLike} onToggleFollow={handleToggleFollow} onDeletePost={handleDeletePost} currentUsername={user?.username} />
                })}
              </div>
            )}
            {nextCursor !== null ? (
              <div className="ds-feed-load-more">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={loadingMore}
                  onClick={handleLoadMoreClick}
                >
                  {loadingMore ? "Loading..." : "Load more"}
                </Button>
                {loadMoreError && (
                  <p className="ds-feed-error">{loadMoreError}</p>
                )}
              </div>
            ) : (
              <p className="ds-feed-end-text">{"You're all caught up"}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Feed;
