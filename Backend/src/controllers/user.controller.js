const followModel = require("../models/follow.model");
const postModel = require("../models/post.model");
const userModel = require("../models/user.model");

async function validateTargetUser(req, res, selfErrorMessage) {
  const followerUsername = req.user.username;
  const followeeUsername = String(req.params.username);

  if (followeeUsername === followerUsername) {
    res.status(400).json({
      message: selfErrorMessage,
    });
    return null;
  }

  const targetUser = await userModel
    .findOne({ username: followeeUsername })
    .select("_id username")
    .lean();

  if (!targetUser) {
    res.status(404).json({
      message: "User not found",
    });
    return null;
  }

  return { followerUsername, followeeUsername };
}

async function followUserController(req, res) {
  const target = await validateTargetUser(
    req,
    res,
    "You cannot follow yourself",
  );
  if (!target) {
    return;
  }

  const { followerUsername, followeeUsername } = target;

  try {
    await followModel.updateOne(
      { follower: followerUsername, followee: followeeUsername },
      {
        $setOnInsert: {
          follower: followerUsername,
          followee: followeeUsername,
        },
      },
      { upsert: true },
    );
  } catch (err) {
    if (
      err?.code !== 11000 ||
      !(await followModel.exists({
        follower: followerUsername,
        followee: followeeUsername,
      }))
    ) {
      throw err;
    }
  }

  const followersCount = await followModel.countDocuments({
    followee: followeeUsername,
  });

  return res.status(200).json({
    message: "Followed",
    isFollowing: true,
    followersCount,
  });
}

async function unFollowUserController(req, res) {
  const target = await validateTargetUser(
    req,
    res,
    "You cannot unfollow yourself",
  );
  if (!target) {
    return;
  }

  const { followerUsername, followeeUsername } = target;

  await followModel.deleteOne({
    follower: followerUsername,
    followee: followeeUsername,
  });

  const followersCount = await followModel.countDocuments({
    followee: followeeUsername,
  });

  return res.status(200).json({
    message: "Unfollowed",
    isFollowing: false,
    followersCount,
  });
}

async function getUserProfileController(req, res) {
  const username = String(req.params.username);
  const viewerUsername = req.user.username;

  const targetUser = await userModel
    .findOne({ username })
    .select("_id username bio profileImage")
    .lean();

  if (!targetUser) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  const [posts, followersCount, followingCount, isFollowingDoc] =
    await Promise.all([
      postModel
        .find({ user: targetUser._id })
        .sort({ _id: -1 })
        .select("_id imgUrl caption")
        .lean(),
      followModel.countDocuments({ followee: targetUser.username }),
      followModel.countDocuments({ follower: targetUser.username }),
      viewerUsername === targetUser.username
        ? Promise.resolve(null)
        : followModel.exists({
            follower: viewerUsername,
            followee: targetUser.username,
          }),
    ]);

  return res.status(200).json({
    user: {
      username: targetUser.username,
      bio: targetUser.bio ?? "",
      profileImage: targetUser.profileImage ?? "",
      postsCount: posts.length,
      followersCount,
      followingCount,
      isFollowing: Boolean(isFollowingDoc),
    },
    posts: posts.map((post) => ({
      _id: post._id,
      imgUrl: post.imgUrl,
      caption: post.caption ?? "",
    })),
  });
}



module.exports = { 
    followUserController,
    unFollowUserController,
    getUserProfileController

 };
