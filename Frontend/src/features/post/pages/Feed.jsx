import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import "../style/feed.scss"
import Post from "../components/Post";
import { usePost } from "../hooks/use.post";
import { useAuth } from "../../auth/hooks/useAuth";
import Nav from "../../shared/components/Nav";



const Feed = () => {
   const { user } = useAuth();
   const { feed , handleGetFeed , loading, handleToggleLike, handleToggleFollow, handleLoadMore, handleDeletePost} = usePost()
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

   useEffect(()=>{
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
   },[handleGetFeed])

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

   if(error){
    return (
      <main className="feed-page">
        <Nav/>
        <p>{error}</p>
        <button type="button" onClick={handleRetry} className="button primary-button">
          Try again
        </button>
      </main>
    )
   }

   if(loading || !feed){
    return (<main><h1>Feed is loading....</h1></main>)
   }

  
   





    
    
    
  return (
    <main className="feed-page">
          <Nav/>
      <div className="feed">
        {mode === "explore" && (
          <div className="feed-explore-note">
            <p>
              {"You're not following anyone with posts yet, so you're seeing posts from everyone. Follow someone to personalize your feed."}
            </p>
            <Link to="/search">Find people</Link>
          </div>
        )}
        {feed.length === 0 && nextCursor === null ? (
          <div className="feed-end-text">
            <p>No posts yet</p>
            <Link
              className="button primary-button"
              style={{ textDecoration: "none" }}
              to="/create-post"
            >
              Create the first post
            </Link>
          </div>
        ) : (
          <>
            {feed.length > 0 && (
              <div className="posts">
              {feed.map(post=>{
                return <Post key={post._id} user={post.user} post={post} onToggleLike={handleToggleLike} onToggleFollow={handleToggleFollow} onDeletePost={handleDeletePost} currentUsername={user?.username}/>
              })}
              </div>
            )}
            {nextCursor !== null ? (
              <div className="feed-load-more">
                <button
                  type="button"
                  className="button primary-button"
                  disabled={loadingMore}
                  onClick={handleLoadMoreClick}
                >
                  {loadingMore ? "Loading..." : "Load more"}
                </button>
                {loadMoreError && (
                  <p className="feed-end-text error">{loadMoreError}</p>
                )}
              </div>
            ) : (
              <p className="feed-end-text">{"You're all caught up"}</p>
            )}
          </>
        )}
      </div>
    </main>
  );
};

export default Feed;
