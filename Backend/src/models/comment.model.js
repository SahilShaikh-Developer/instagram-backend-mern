const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "posts",
      required: [true, "post id is required for creating a comment"],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: [true, "user id is required for creating a comment"],
    },
    text: {
      type: String,
      required: [true, "text is required for creating a comment"],
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

commentSchema.index({ post: 1, _id: -1 });

const commentModel = mongoose.model("comments", commentSchema);

module.exports = commentModel;
