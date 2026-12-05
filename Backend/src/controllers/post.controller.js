const mongoose = require("mongoose");
const postModel = require("../models/post.model");
const ImageKit = require("@imagekit/nodejs");
const { toFile } = require("@imagekit/nodejs");
const jwt = require("jsonwebtoken");
const likeModel = require("../models/like.model");
const followModel = require("../models/follow.model");
const userModel = require("../models/user.model");
const commentModel = require("../models/comment.model");

const imageKit = new ImageKit({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
});

async function createPostController(req, res) {
  if (!req.file) {
    return res.status(400).json({
      message: "Image is required",
    });
  }

  const file = await imageKit.files.upload({
    file: await toFile(Buffer.from(req.file.buffer), "file"),
    fileName: "test",
    folder: "insta-clone-posts",
  });

  const post = await postModel.create({
    caption: req.body.caption,
    imgUrl: file.url,
    user: req.user.id,
  });

  res.status(201).json({
    message: "Post create successfully",
    post,
  });
}

async function getPostController(req, res) {
  const userId = req.user.id;
  const post = await postModel.find({
    user: userId,
  });

  res.status(200).json({
    message: "Posts fetched successfully",
    post,
  });
}

async function getPostDetailsController(req, res) {
  const userId = req.user.id;
  const postId = req.params.postId;

  const post = await postModel.findById(postId);

  if (!post) {
    return res.status(404).json({
      message: "Post not found",
    });
  }

  const isValidUser = post.user.toString() === userId;

  if (!isValidUser) {
    return res.status(403).json({
      message: "forbidden content",
    });
  }

  return res.status(200).json({
    message: "Post fetched successfully",
    post,
  });
}

async function validateTargetPost(postId, res) {
  if (!/^[0-9a-fA-F]{24}$/.test(postId) || !mongoose.isValidObjectId(postId)) {
    res.status(400).json({
      message: "Invalid post id",
    });
    return null;
  }

  const post = await postModel.findById(postId);
  if (!post) {
    res.status(404).json({
      message: "Post not found",
    });
    return null;
  }

  return post;
}

async function likePostController(req, res) {
  const username = req.user.username;
  const postId = req.params.postId;

  const post = await validateTargetPost(postId, res);
  if (!post) {
    return;
  }

  try {
    await likeModel.updateOne(
      { post: postId, user: username },
      { $setOnInsert: { post: postId, user: username } },
      { upsert: true },
    );
  } catch (err) {
    if (
      err?.code !== 11000 ||
      !(await likeModel.exists({ post: postId, user: username }))
    ) {
      throw err;
    }
  }

  const likesCount = await likeModel.countDocuments({ post: postId });

  return res.status(200).json({
    message: "Post liked",
    liked: true,
    likesCount,
  });
}

async function unlikePostController(req, res) {
  const username = req.user.username;
  const postId = req.params.postId;

  const post = await validateTargetPost(postId, res);
  if (!post) {
    return;
  }

  await likeModel.deleteOne({
    post: postId,
    user: username,
  });

  const likesCount = await likeModel.countDocuments({ post: postId });

  return res.status(200).json({
    message: "Post unliked",
    liked: false,
    likesCount,
  });
}

async function getFeedController(req, res) {
  const user = req.user;
  const pageSize = 10;
  const rawMode = req.query.mode;
  const rawCursor = req.query.cursor;

  if (
    rawMode !== undefined &&
    (typeof rawMode !== "string" ||
      (rawMode !== "following" && rawMode !== "explore"))
  ) {
    return res.status(400).json({
      message: "Invalid mode",
    });
  }

  let cursorId = null;
  if (rawCursor !== undefined) {
    if (
      typeof rawCursor !== "string" ||
      !/^[0-9a-fA-F]{24}$/.test(rawCursor) ||
      !mongoose.isValidObjectId(rawCursor)
    ) {
      return res.status(400).json({
        message: "Invalid cursor",
      });
    }
    cursorId = new mongoose.Types.ObjectId(rawCursor);
  }

  let mode = rawMode;
  let followeeSet = null;
  let allowedAuthorIds = null;

  if (mode === undefined || mode === "following") {
    let viewerId = null;
    if (user.id && /^[0-9a-fA-F]{24}$/.test(String(user.id))) {
      viewerId = new mongoose.Types.ObjectId(String(user.id));
    } else {
      const viewerDoc = await userModel
        .findOne({ username: user.username })
        .select("_id")
        .lean();
      if (viewerDoc) {
        viewerId = viewerDoc._id;
      }
    }

    const followDocs = await followModel
      .find({ follower: user.username })
      .select("followee -_id")
      .lean();
    const followeeUsernames = followDocs.map((entry) => entry.followee);
    followeeSet = new Set(followeeUsernames);

    const followeeUsers =
      followeeUsernames.length > 0
        ? await userModel
            .find({ username: { $in: followeeUsernames } })
            .select("_id")
            .lean()
        : [];
    const followeeIds = followeeUsers.map((entry) => entry._id);

    if (mode === undefined) {
      const hasFollowingPosts =
        followeeIds.length > 0
          ? await postModel.exists({ user: { $in: followeeIds } })
          : null;
      mode = hasFollowingPosts ? "following" : "explore";
    }

    if (mode === "following") {
      allowedAuthorIds = viewerId
        ? [...followeeIds, viewerId]
        : followeeIds;
    }
  }

  const postFilter = {};
  if (mode === "following") {
    postFilter.user = { $in: allowedAuthorIds };
  }
  if (cursorId) {
    postFilter._id = { $lt: cursorId };
  }

  const rawPosts = await postModel
    .find(postFilter)
    .sort({ _id: -1 })
    .limit(pageSize + 1)
    .populate("user", "username profileImage")
    .lean();

  const hasMore = rawPosts.length > pageSize;
  const posts = hasMore ? rawPosts.slice(0, pageSize) : rawPosts;
  const nextCursor = hasMore ? posts[posts.length - 1]._id.toString() : null;

  if (posts.length === 0) {
    return res.status(200).json({
      message: "Post fetched successfully",
      posts: [],
      mode,
      nextCursor: null,
    });
  }

  const postIds = posts.map((post) => new mongoose.Types.ObjectId(post._id));
  const authorUsernames = [
    ...new Set(
      posts
        .map((post) => post.user?.username)
        .filter((username) => username && username !== user.username),
    ),
  ];

  const [likeCounts, userLikes, userFollows, commentCounts] = await Promise.all([
    likeModel.aggregate([
      { $match: { post: { $in: postIds } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]),
    likeModel
      .find({ post: { $in: postIds }, user: user.username })
      .select("post -_id")
      .lean(),
    followeeSet !== null
      ? Promise.resolve(null)
      : authorUsernames.length > 0
        ? followModel
            .find({
              follower: user.username,
              followee: { $in: authorUsernames },
            })
            .select("followee -_id")
            .lean()
        : Promise.resolve([]),
    commentModel.aggregate([
      { $match: { post: { $in: postIds } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]),
  ]);

  const likesCountMap = new Map(
    likeCounts.map((entry) => [entry._id.toString(), entry.count]),
  );
  const likedPostIds = new Set(userLikes.map((entry) => entry.post.toString()));
  const followedAuthors =
    followeeSet !== null
      ? followeeSet
      : new Set(userFollows.map((entry) => entry.followee));
  const commentsCountMap = new Map(
    commentCounts.map((entry) => [entry._id.toString(), entry.count]),
  );

  const enrichedPosts = posts.map((post) => ({
    ...post,
    user: post.user
      ? {
          ...post.user,
          isFollowing:
            post.user.username !== user.username &&
            followedAuthors.has(post.user.username),
        }
      : null,
    isLiked: likedPostIds.has(post._id.toString()),
    likesCount: likesCountMap.get(post._id.toString()) || 0,
    commentsCount: commentsCountMap.get(post._id.toString()) || 0,
  }));

  res.status(200).json({
    message: "Post fetched successfully",
    posts: enrichedPosts,
    mode,
    nextCursor,
  });
}

async function deletePostController(req, res) {
  const postId = req.params.postId;

  const post = await validateTargetPost(postId, res);
  if (!post) {
    return;
  }

  if (post.user?.toString() !== String(req.user.id)) {
    return res.status(403).json({
      message: "You can only delete your own posts",
    });
  }

  const deletedPost = await postModel.findOneAndDelete({
    _id: post._id,
    user: post.user,
  });

  if (!deletedPost) {
    return res.status(404).json({
      message: "Post not found",
    });
  }

  await Promise.all([
    likeModel.deleteMany({ post: deletedPost._id }),
    commentModel.deleteMany({ post: deletedPost._id }),
  ]);

  return res.status(200).json({
    message: "Post deleted",
    postId: deletedPost._id.toString(),
  });
}

module.exports = {
  createPostController,
  getPostController,
  getPostDetailsController,
  likePostController,
  unlikePostController,
  getFeedController,
  deletePostController,
  validateTargetPost
};
