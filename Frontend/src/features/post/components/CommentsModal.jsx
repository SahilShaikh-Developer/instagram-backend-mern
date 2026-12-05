import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import CommentItem from "./CommentItem";
import "../style/comments.scss";

const CommentsModal = ({
  open,
  count,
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
  retry,
  loadMore,
  submit,
  remove,
  onClose,
  triggerRef,
}) => {
  const titleId = useId();
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      if (status === "success" && inputRef.current) {
        inputRef.current.focus();
      } else if (dialogRef.current) {
        dialogRef.current.focus();
      }
      return;
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef?.current?.focus();
    }
  }, [open, status, triggerRef]);

  if (!open) {
    return null;
  }

  const trimmedLength = text.trim().length;
  const isSubmitDisabled = trimmedLength === 0 || trimmedLength > 300 || posting;

  const handleFormSubmit = (event) => {
    event.preventDefault();
    submit();
  };

  return createPortal(
    <div
      className="comments-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className="comments-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="comments-header">
          <h2 id={titleId} className="comments-title">
            Comments ({count})
          </h2>
          <button
            type="button"
            className="comments-close-btn"
            aria-label="Close comments"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className="comments-body">
          {status === "loading" && (
            <p className="comments-status">Loading comments...</p>
          )}

          {status === "error" && (
            <div className="comments-error-state">
              <p className="comments-error">{error}</p>
              <button
                type="button"
                className="comments-btn-primary"
                onClick={retry}
              >
                Try again
              </button>
            </div>
          )}

          {status === "success" && (
            <>
              <form className="comments-form" onSubmit={handleFormSubmit}>
                <textarea
                  ref={inputRef}
                  className="comments-input"
                  rows={2}
                  maxLength={300}
                  aria-label="Add a comment"
                  placeholder="Add a comment..."
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                />
                <div className="comments-form-footer">
                  <span className="comments-counter">{text.length}/300</span>
                  <button
                    type="submit"
                    className="comments-btn-primary"
                    disabled={isSubmitDisabled}
                  >
                    {posting ? "Posting..." : "Post"}
                  </button>
                </div>
                {postError && <p className="comments-error">{postError}</p>}
              </form>

              {comments.length === 0 && nextCursor === null ? (
                <p className="comments-empty">No comments yet</p>
              ) : (
                <ul className="comments-list">
                  {comments.map((comment) => (
                    <CommentItem
                      key={comment._id}
                      comment={comment}
                      onDelete={remove}
                    />
                  ))}
                </ul>
              )}

              {nextCursor !== null && (
                <div className="comments-load-more">
                  <button
                    type="button"
                    className="comments-btn-primary"
                    disabled={loadingMore}
                    onClick={loadMore}
                  >
                    {loadingMore ? "Loading..." : "Load more comments"}
                  </button>
                  {loadMoreError && (
                    <p className="comments-error">{loadMoreError}</p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default CommentsModal;
