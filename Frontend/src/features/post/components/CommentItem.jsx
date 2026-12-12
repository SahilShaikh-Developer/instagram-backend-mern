import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Avatar, Button } from "../../../design-system";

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
    <li className="ds-comment-item">
      <div className="ds-comment-item__header">
        <div className="ds-comment-author">
          {comment.user ? (
            <Link
              className="ds-comment-author-link"
              to={`/profile/${encodeURIComponent(comment.user.username)}`}
            >
              <Avatar
                size="xs"
                src={comment.user.profileImage}
                alt={`${comment.user.username}'s avatar`}
                name={comment.user.username}
              />
              <span className="ds-comment-username">{comment.user.username}</span>
            </Link>
          ) : (
            <span className="ds-comment-author-deleted">Deleted user</span>
          )}
          <time className="ds-comment-time" dateTime={comment.createdAt}>
            {comment.createdAt
              ? new Date(comment.createdAt).toLocaleString()
              : ""}
          </time>
        </div>
        {comment.canDelete && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="ds-comment-delete-btn"
            disabled={deleting}
            onClick={handleDeleteClick}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        )}
      </div>
      <p className="ds-comment-text">{comment.text}</p>
      {deleteError && <p className="ds-comment-error">{deleteError}</p>}
    </li>
  );
};

export default CommentItem;
