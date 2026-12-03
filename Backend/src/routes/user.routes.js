const express = require("express")
const identifyUser = require("../middlewares/auth.middleware")
const { avatarUpload } = require("../middlewares/upload.middleware")
const userController = require("../controllers/user.controller")



const userRouter = express.Router()


//@route POST /api/users/follow/:username
//@description Follow a user
//@access private

userRouter.post("/follow/:username",identifyUser,userController.followUserController)


//@route DELETE /api/users/follow/:username
//@description Unfollow a user
//@access private

userRouter.delete("/follow/:username",identifyUser,userController.unFollowUserController)

userRouter.get("/search",identifyUser,userController.searchUsersController)

userRouter.patch("/me",identifyUser,avatarUpload,userController.updateMyProfileController)

userRouter.get("/:username",identifyUser,userController.getUserProfileController)




module.exports = userRouter