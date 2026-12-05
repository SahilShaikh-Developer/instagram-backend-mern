import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

const CommentItem = ({ comment, onDelete }) => {
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const deletingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleDeleteClick = async () => {
    if (!comment.canDelete || !onDelete || deleting || deletingRef.current) {
      return;
    }

    if (!window.confirm("Delete this comment?")) {
      return;
    }

    deletingRef.current = true;
    setDeleting(true);
    setDeleteError("");

    try {
      const result = await onDelete(comment._id);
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
    <li className="comment-item">
      <div className="comment-item-header">
        {comment.user ? (
          <Link
            className="comment-author-link"
            to={`/profile/${encodeURIComponent(comment.user.username)}`}
          >
            <img
              className="comment-avatar"
              src={comment.user.profileImage}
              alt={`${comment.user.username}'s avatar`}
            />
            <span className="comment-username">{comment.user.username}</span>
          </Link>
        ) : (
          <span className="comment-author-deleted">Deleted user</span>
        )}
        <div className="comment-meta">
          <time className="comment-time" dateTime={comment.createdAt}>
            {comment.createdAt
              ? new Date(comment.createdAt).toLocaleString()
              : ""}
          </time>
          {comment.canDelete && (
            <button
              type="button"
              className="comment-delete-btn"
              disabled={deleting}
              onClick={handleDeleteClick}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          )}
        </div>
      </div>
      <p className="comment-text">{comment.text}</p>
      {deleteError && <p className="comment-delete-error">{deleteError}</p>}
    </li>
  );
};

export default CommentItem;
