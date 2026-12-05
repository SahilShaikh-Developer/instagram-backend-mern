const express = require("express");
const multer = require("multer");
const postController = require("../controllers/post.controller");
const commentController = require("../controllers/comment.controller");
const identifyUser = require("../middlewares/auth.middleware");
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const postRouter = express.Router();

/**
 * @route POST /api/posts [protected]
 * @description Create a post with the content and image (optional) provided in the request body. The post should be associated with the user that the request come from
 */

postRouter.post(
  "/",
  upload.single("image"),identifyUser,
  postController.createPostController,
);

/**
 * @route GET /api/posts/ [protected]
 * @description Get all the posts created by the user that the request come from. also return the total number of posts created by the user
 */

postRouter.get("/",identifyUser, postController.getPostController);

/**
 * @route GET /api/posts/details/:postid
 * @description return an detail about specific post with the id. also check whether the post belongs to the user that the request come from
 */

postRouter.get("/details/:postId",identifyUser, postController.getPostDetailsController);

/**
 * @route POST /api/posts/like/:postid
 * @description like a post with the id provided in the request params. 
 */

postRouter.post("/like/:postId",identifyUser,postController.likePostController)

postRouter.delete("/like/:postId",identifyUser,postController.unlikePostController)

/* 
@route GET /api/posts/feed
@description get all the post created in the DB
@access private
*/

postRouter.get("/feed",identifyUser,postController.getFeedController)

postRouter.delete("/:postId",identifyUser,postController.deletePostController)

postRouter.get("/:postId/comments",identifyUser,commentController.getCommentsController)

postRouter.post("/:postId/comments",identifyUser,commentController.addCommentController)

postRouter.delete("/:postId/comments/:commentId",identifyUser,commentController.deleteCommentController)

module.exports = postRouter;
