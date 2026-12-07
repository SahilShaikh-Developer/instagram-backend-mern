import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useComments } from "../hooks/useComments";
import CommentsModal from "./CommentsModal";

const Post = ({ user, post, onToggleLike, onToggleFollow, onDeletePost, currentUsername }) => {
  const [liking, setLiking] = useState(false);
  const [likeError, setLikeError] = useState("");
  const likingRef = useRef(false);
  const [following, setFollowing] = useState(false);
  const [followError, setFollowError] = useState("");
  const followingRef = useRef(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const deletingRef = useRef(false);
  const mountedRef = useRef(true);
  const commentButtonRef = useRef(null);
  const commentsState = useComments(post._id, post.commentsCount ?? 0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const canFollow = Boolean(
    post.user &&
    onToggleFollow &&
    currentUsername &&
    post.user.username !== currentUsername,
  );

  const canDelete = Boolean(
    post.user &&
    onDeletePost &&
    currentUsername &&
    post.user.username === currentUsername,
  );

  const likesCount = post.likesCount ?? 0;

  const handleLikeClick = async () => {
    if (liking || likingRef.current) {
      return;
    }

    likingRef.current = true;
    setLiking(true);
    setLikeError("");

    try {
      const result = await onToggleLike(post._id, !post.isLiked);
      if (!result.success) {
        setLikeError(result.message);
      }
    } finally {
      likingRef.current = false;
      setLiking(false);
    }
  };

  const handleFollowClick = async () => {
    if (!canFollow || following || followingRef.current) {
      return;
    }

    followingRef.current = true;
    setFollowing(true);
    setFollowError("");

    try {
      const result = await onToggleFollow(
        post.user.username,
        !post.user.isFollowing,
      );
      if (mountedRef.current && result && !result.success && !result.ignored) {
        setFollowError(result.message);
      }
    } finally {
      followingRef.current = false;
      if (mountedRef.current) {
        setFollowing(false);
      }
    }
  };

  const handleDeleteClick = async () => {
    if (!canDelete || deleting || deletingRef.current) {
      return;
    }

    if (!window.confirm("Delete this post? This can't be undone.")) {
      return;
    }

    deletingRef.current = true;
    setDeleting(true);
    setDeleteError("");

    try {
      const result = await onDeletePost(post._id);
      if (
        mountedRef.current &&
        result &&
        !result.success &&
        !result.ignored &&
        result.message
      ) {
        setDeleteError(result.message);
      }
    } finally {
      deletingRef.current = false;
      if (mountedRef.current) {
        setDeleting(false);
      }
    }
  };

  return (
    <div className="post">
      <div className="post-header">
        {post.user && user && (
          <Link
            className="user-link"
            to={`/profile/${encodeURIComponent(post.user.username)}`}
          >
            <div className="user">
              <div className="img-wrapper">
                <img
                  src={user.profileImage}
                  alt=""
                />
              </div>
              <p>{user.username}</p>
            </div>
          </Link>
        )}
        {canFollow && (
          <button
            type="button"
            className={`follow-btn${post.user.isFollowing ? " following" : ""}`}
            disabled={following}
            onClick={handleFollowClick}
          >
            {post.user.isFollowing ? "Unfollow" : "Follow"}
          </button>
        )}
        {canDelete && (
          <button
            type="button"
            className="delete-btn"
            disabled={deleting}
            onClick={handleDeleteClick}
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        )}
      </div>
      {followError && <p className="follow-error">{followError}</p>}
      {deleteError && <p className="delete-error">{deleteError}</p>}
      <img
        src={post.imgUrl}
        alt=""
      />
      <div className="icons">
        <div className="left">
          <button
            type="button"
            className={post.isLiked ? "like" : ""}
            aria-pressed={Boolean(post.isLiked)}
            aria-label={post.isLiked ? "Unlike" : "Like"}
            onClick={handleLikeClick}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              {post.isLiked ? (
                <path d="M12.001 4.52853C14.35 2.42 17.98 2.49 20.2426 4.75736C22.5053 7.02472 22.583 10.637 20.4786 12.993L11.9999 21.485L3.52138 12.993C1.41705 10.637 1.49571 7.01901 3.75736 4.75736C6.02157 2.49315 9.64519 2.41687 12.001 4.52853Z"></path>
              ) : (
                <path d="M12.001 4.52853C14.35 2.42 17.98 2.49 20.2426 4.75736C22.5053 7.02472 22.583 10.637 20.4786 12.993L11.9999 21.485L3.52138 12.993C1.41705 10.637 1.49571 7.01901 3.75736 4.75736C6.02157 2.49315 9.64519 2.41687 12.001 4.52853ZM18.827 6.1701C17.3279 4.66794 14.9076 4.60701 13.337 6.01687L12.0019 7.21524L10.6661 6.01781C9.09098 4.60597 6.67506 4.66808 5.17157 6.17157C3.68183 7.66131 3.60704 10.0473 4.97993 11.6232L11.9999 18.6543L19.0201 11.6232C20.3935 10.0467 20.319 7.66525 18.827 6.1701Z"></path>
              )}
            </svg>
          </button>
          <button
            type="button"
            className="comment-btn"
            aria-label="Open comments"
            ref={commentButtonRef}
            onClick={commentsState.openComments}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M5.76282 17H20V5H4V18.3851L5.76282 17ZM6.45455 19L2 22.5V4C2 3.44772 2.44772 3 3 3H21C21.5523 3 22 3.44772 22 4V18C22 18.5523 21.5523 19 21 19H6.45455Z"></path>
            </svg>
            {commentsState.count > 0 && (
              <span className="comment-count">{commentsState.count}</span>
            )}
          </button>
          <button>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M13 14H11C7.54202 14 4.53953 15.9502 3.03239 18.8107C3.01093 18.5433 3 18.2729 3 18C3 12.4772 7.47715 8 13 8V2.5L23.5 11L13 19.5V14ZM11 12H15V15.3078L20.3214 11L15 6.69224V10H13C10.5795 10 8.41011 11.0749 6.94312 12.7735C8.20873 12.2714 9.58041 12 11 12Z"></path>
            </svg>
          </button>
        </div>
        <div className="right">
          <button>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M5 2H19C19.5523 2 20 2.44772 20 3V22.1433C20 22.4194 19.7761 22.6434 19.5 22.6434C19.4061 22.6434 19.314 22.6168 19.2344 22.5669L12 18.0313L4.76559 22.5669C4.53163 22.7136 4.22306 22.6429 4.07637 22.4089C4.02647 22.3293 4 22.2373 4 22.1433V3C4 2.44772 4.44772 2 5 2ZM18 4H6V19.4324L12 15.6707L18 19.4324V4Z"></path>
            </svg>
          </button>
        </div>
      </div>
      <div className="bottom">
        <p className="likes-count">
          {likesCount} {likesCount === 1 ? "like" : "likes"}
        </p>
        {likeError && <p className="like-error">{likeError}</p>}
        <p className="caption">{post.caption}</p>
      </div>
      <CommentsModal
        {...commentsState}
        onClose={commentsState.closeComments}
        triggerRef={commentButtonRef}
      />
    </div>
  );
};

export default Post;
