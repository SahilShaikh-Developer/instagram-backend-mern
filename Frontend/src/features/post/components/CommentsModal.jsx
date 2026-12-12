import { useEffect, useRef } from "react";
import CommentItem from "./CommentItem";
import "../style/comments.scss";
import { Button, Modal, TextField } from "../../../design-system";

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
  const inputRef = useRef(null);
  const didAutoFocusInputRef = useRef(false);

  useEffect(() => {
    if (!open) {
      didAutoFocusInputRef.current = false;
      return;
    }

    if (status === "success" && !didAutoFocusInputRef.current && inputRef.current) {
      didAutoFocusInputRef.current = true;
      const dialogEl = inputRef.current.closest('[role="dialog"]');
      const active = document.activeElement;
      if (active === document.body || (dialogEl && active === dialogEl)) {
        inputRef.current.focus();
      }
    }
  }, [open, status]);

  const trimmedLength = text.trim().length;
  const isSubmitDisabled = trimmedLength === 0 || trimmedLength > 300 || posting;

  const handleFormSubmit = (event) => {
    event.preventDefault();
    submit();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Comments (${count})`}
      size="md"
      returnFocusRef={triggerRef}
      initialFocusRef={inputRef}
      closeLabel="Close comments"
    >
      <div className="ds-comments">
        {status === "loading" && (
          <p className="ds-comments-status">Loading comments...</p>
        )}

        {status === "error" && (
          <div className="ds-comments-error-state">
            <p className="ds-comments-error">{error}</p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={retry}
            >
              Try again
            </Button>
          </div>
        )}

        {status === "success" && (
          <>
            <form className="ds-comments-form" onSubmit={handleFormSubmit}>
              <TextField
                ref={inputRef}
                label="Add a comment"
                className="ds-comments-field"
                multiline
                rows={2}
                maxLength={300}
                placeholder="Add a comment..."
                value={text}
                onChange={(event) => setText(event.target.value)}
                counter={`${text.length}/300`}
                error={postError || undefined}
              />
              <div className="ds-comments-form-actions">
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isSubmitDisabled}
                >
                  {posting ? "Posting..." : "Post"}
                </Button>
              </div>
            </form>

            {comments.length === 0 && nextCursor === null ? (
              <p className="ds-comments-empty">No comments yet</p>
            ) : (
              <ul className="ds-comments-list">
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
              <div className="ds-comments-load-more">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={loadingMore}
                  onClick={loadMore}
                >
                  {loadingMore ? "Loading..." : "Load more comments"}
                </Button>
                {loadMoreError && (
                  <p className="ds-comments-error">{loadMoreError}</p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
};

export default CommentsModal;
