const followModel = require("../models/follow.model");
const postModel = require("../models/post.model");
const userModel = require("../models/user.model");
const ImageKit = require("@imagekit/nodejs");
const { toFile } = require("@imagekit/nodejs");

const imageKit = new ImageKit({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
});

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

async function searchUsersController(req, res) {
  const rawQuery = req.query.q;

  if (rawQuery === undefined) {
    return res.status(200).json({ users: [] });
  }

  if (typeof rawQuery !== "string") {
    return res.status(400).json({
      message: "Invalid search query",
    });
  }

  const trimmedQuery = rawQuery.trim();

  if (trimmedQuery.length === 0) {
    return res.status(200).json({ users: [] });
  }

  if (trimmedQuery.length > 50) {
    return res.status(400).json({
      message: "Search query is too long",
    });
  }

  const viewerUsername = req.user.username;
  const escapedQuery = trimmedQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const prefixRegex = new RegExp(`^${escapedQuery}`, "i");

  const matchedUsers = await userModel
    .find({ username: prefixRegex })
    .sort({ username: 1 })
    .limit(10)
    .select("username profileImage -_id")
    .lean();

  if (matchedUsers.length === 0) {
    return res.status(200).json({ users: [] });
  }

  const candidateUsernames = matchedUsers
    .map((user) => user.username)
    .filter((username) => username !== viewerUsername);

  const followDocs =
    candidateUsernames.length > 0
      ? await followModel
          .find({
            follower: viewerUsername,
            followee: { $in: candidateUsernames },
          })
          .select("followee -_id")
          .lean()
      : [];

  const followingSet = new Set(followDocs.map((doc) => doc.followee));

  return res.status(200).json({
    users: matchedUsers.map((user) => ({
      username: user.username,
      profileImage: user.profileImage ?? "",
      isFollowing:
        user.username !== viewerUsername && followingSet.has(user.username),
    })),
  });
}

async function updateMyProfileController(req, res) {
  const rawBio = req.body?.bio;
  const hasBio = rawBio !== undefined;
  const hasAvatar = Boolean(req.file);

  let trimmedBio;
  if (hasBio) {
    if (typeof rawBio !== "string") {
      return res.status(400).json({
        message: "Invalid bio",
      });
    }
    trimmedBio = rawBio.trim();
    if (trimmedBio.length > 150) {
      return res.status(400).json({
        message: "Bio must be at most 150 characters",
      });
    }
  }

  if (!hasBio && !hasAvatar) {
    return res.status(400).json({
      message: "Nothing to update",
    });
  }

  let profileImage;
  if (hasAvatar) {
    try {
      const file = await imageKit.files.upload({
        file: await toFile(Buffer.from(req.file.buffer), "file"),
        fileName: "avatar",
        folder: "insta-clone-avatars",
      });
      profileImage = file.url;
    } catch (err) {
      console.error(err?.message || "Image upload failed");
      return res.status(502).json({
        message: "Image upload failed. Please try again.",
      });
    }
  }

  const updates = {};
  if (hasBio) {
    updates.bio = trimmedBio;
  }
  if (profileImage !== undefined) {
    updates.profileImage = profileImage;
  }

  const updatedUser = await userModel
    .findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { returnDocument: "after" },
    )
    .select("username email bio profileImage -_id")
    .lean();

  if (!updatedUser) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  return res.status(200).json({
    message: "Profile updated",
    user: {
      username: updatedUser.username,
      email: updatedUser.email,
      bio: updatedUser.bio,
      profileImage: updatedUser.profileImage,
    },
  });
}

module.exports = { 
    followUserController,
    unFollowUserController,
    getUserProfileController,
    searchUsersController,
    updateMyProfileController
 };
