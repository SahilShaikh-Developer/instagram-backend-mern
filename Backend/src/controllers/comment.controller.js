const mongoose = require("mongoose");
const commentModel = require("../models/comment.model");
const { validateTargetPost } = require("./post.controller");

function isValidObjectId(id) {
  return (
    typeof id === "string" &&
    /^[0-9a-fA-F]{24}$/.test(id) &&
    mongoose.isValidObjectId(id)
  );
}

function formatComment(comment, postOwnerId, viewerId) {
  const commentUserId = comment.user?._id?.toString();
  const canDelete =
    Boolean(commentUserId && commentUserId === viewerId) ||
    Boolean(postOwnerId && postOwnerId === viewerId);

  return {
    _id: comment._id,
    text: comment.text,
    createdAt: comment.createdAt,
    user: comment.user
      ? {
        _id: comment.user._id,
        username: comment.user.username,
        profileImage: comment.user.profileImage,
      }
      : null,
    canDelete,
  };
}

async function getCommentsController(req, res) {
  const post = await validateTargetPost(req.params.postId, res);
  if (!post) {
    return;
  }

  const rawCursor = req.query.cursor;
  let cursorId = null;
  if (rawCursor !== undefined) {
    if (!isValidObjectId(rawCursor)) {
      return res.status(400).json({
        message: "Invalid cursor",
      });
    }
    cursorId = new mongoose.Types.ObjectId(rawCursor);
  }

  const pageSize = 10;
  const filter = { post: post._id };
  if (cursorId) {
    filter._id = { $lt: cursorId };
  }

  const rawComments = await commentModel
    .find(filter)
    .sort({ _id: -1 })
    .limit(pageSize + 1)
    .populate("user", "username profileImage")
    .lean();

  const hasMore = rawComments.length > pageSize;
  const comments = hasMore ? rawComments.slice(0, pageSize) : rawComments;
  const nextCursor = hasMore
    ? comments[comments.length - 1]._id.toString()
    : null;

  const postOwnerId = post.user?.toString();
  const viewerId = String(req.user.id);

  return res.status(200).json({
    comments: comments.map((comment) =>
      formatComment(comment, postOwnerId, viewerId),
    ),
    nextCursor,
  });
}

async function addCommentController(req, res) {
  const post = await validateTargetPost(req.params.postId, res);
  if (!post) {
    return;
  }

  const rawText = req.body?.text;
  if (typeof rawText !== "string") {
    return res.status(400).json({
      message: "Invalid comment",
    });
  }

  const trimmedText = rawText.trim();
  if (trimmedText.length === 0) {
    return res.status(400).json({
      message: "Comment cannot be empty",
    });
  }

  if (trimmedText.length > 300) {
    return res.status(400).json({
      message: "Comment must be at most 300 characters",
    });
  }

  const createdComment = await commentModel.create({
    post: post._id,
    user: req.user.id,
    text: trimmedText,
  });

  const [, commentsCount] = await Promise.all([
    createdComment.populate("user", "username profileImage"),
    commentModel.countDocuments({ post: post._id }),
  ]);

  return res.status(201).json({
    message: "Comment added",
    comment: formatComment(
      createdComment.toObject(),
      post.user?.toString(),
      String(req.user.id),
    ),
    commentsCount,
  });
}

async function deleteCommentController(req, res) {
  const post = await validateTargetPost(req.params.postId, res);
  if (!post) {
    return;
  }

  const commentId = req.params.commentId;
  if (!isValidObjectId(commentId)) {
    return res.status(400).json({
      message: "Invalid comment id",
    });
  }

  const comment = await commentModel
    .findOne({ _id: commentId, post: post._id })
    .select("_id user")
    .lean();

  if (!comment) {
    return res.status(404).json({
      message: "Comment not found",
    });
  }

  const viewerId = String(req.user.id);
  const isCommentAuthor = comment.user?.toString() === viewerId;
  const isPostOwner = post.user?.toString() === viewerId;

  if (!isCommentAuthor && !isPostOwner) {
    return res.status(403).json({
      message: "You cannot delete this comment",
    });
  }

  const deletedComment = await commentModel.findOneAndDelete({
    _id: comment._id,
    post: post._id,
  });

  if (!deletedComment) {
    return res.status(404).json({
      message: "Comment not found",
    });
  }

  const commentsCount = await commentModel.countDocuments({ post: post._id });

  return res.status(200).json({
    message: "Comment deleted",
    commentId: deletedComment._id.toString(),
    commentsCount,
  });
}

module.exports = {
  getCommentsController,
  addCommentController,
  deleteCommentController,
};
