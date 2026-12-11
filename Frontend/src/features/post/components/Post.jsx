import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useComments } from "../hooks/useComments";
import CommentsModal from "./CommentsModal";
import {
  Avatar,
  Bookmark,
  Button,
  Comment,
  Heart,
  IconButton,
  Send,
} from "../../../design-system";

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
    <article className="ds-surface ds-post">
      <div className="ds-post-header">
        {post.user && user && (
          <Link
            className="ds-post-user-link"
            to={`/profile/${encodeURIComponent(post.user.username)}`}
          >
            <Avatar
              size="sm"
              src={user.profileImage}
              alt={`${user.username}'s avatar`}
              name={user.username}
            />
            <span className="ds-post-username">{user.username}</span>
          </Link>
        )}
        {canFollow && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={following}
            onClick={handleFollowClick}
          >
            {post.user.isFollowing ? "Unfollow" : "Follow"}
          </Button>
        )}
        {canDelete && (
          <Button
            type="button"
            variant="danger"
            size="sm"
            disabled={deleting}
            onClick={handleDeleteClick}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        )}
      </div>
      {followError && <p className="ds-post-error">{followError}</p>}
      {deleteError && <p className="ds-post-error">{deleteError}</p>}
      <div className="ds-post-media">
        <img
          className="ds-post-img"
          src={post.imgUrl}
          loading="lazy"
          alt={
            post.caption
              ? post.caption
              : post.user
                ? `Post by ${post.user.username}`
                : "Post image"
          }
        />
      </div>
      <div className="ds-post-actions">
        <div className="ds-post-actions-left">
          <IconButton
            type="button"
            variant="ghost"
            size="md"
            pressed={Boolean(post.isLiked)}
            active={Boolean(post.isLiked)}
            tone="like"
            aria-label={post.isLiked ? "Unlike" : "Like"}
            onClick={handleLikeClick}
          >
            <Heart filled={Boolean(post.isLiked)} size={20} />
          </IconButton>
          <IconButton
            type="button"
            variant="ghost"
            size="md"
            className="ds-post-comment-btn"
            aria-label="Open comments"
            ref={commentButtonRef}
            onClick={commentsState.openComments}
          >
            <Comment size={20} />
            {commentsState.count > 0 && (
              <span className="ds-post-comment-count">{commentsState.count}</span>
            )}
          </IconButton>
          <IconButton
            type="button"
            variant="ghost"
            size="md"
            aria-label="Share post"
            disabled
            title="Coming soon"
          >
            <Send size={20} />
          </IconButton>
        </div>
        <div className="ds-post-actions-right">
          <IconButton
            type="button"
            variant="ghost"
            size="md"
            aria-label="Save post"
            disabled
            title="Coming soon"
          >
            <Bookmark size={20} />
          </IconButton>
        </div>
      </div>
      <div className="ds-post-bottom">
        <p className="ds-post-likes-count">
          {likesCount} {likesCount === 1 ? "like" : "likes"}
        </p>
        {likeError && <p className="ds-post-error">{likeError}</p>}
        {post.caption && (
          <p className="ds-post-caption">
            {post.user && (
              <>
                <span className="ds-post-caption-author">{post.user.username}</span>{" "}
              </>
            )}
            {post.caption}
          </p>
        )}
      </div>
      <CommentsModal
        {...commentsState}
        onClose={commentsState.closeComments}
        triggerRef={commentButtonRef}
      />
    </article>
  );
};

export default Post;
