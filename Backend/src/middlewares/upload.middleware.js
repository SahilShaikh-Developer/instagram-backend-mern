const multer = require("multer");

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

class InvalidFileTypeError extends Error {
  constructor() {
    super("Only JPEG, PNG, WebP or GIF images are allowed");
    this.name = "InvalidFileTypeError";
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter(req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new InvalidFileTypeError());
    }
    cb(null, true);
  },
});

const singleAvatar = upload.single("avatar");

function avatarUpload(req, res, next) {
  singleAvatar(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof InvalidFileTypeError) {
      return res.status(400).json({
        message: err.message,
      });
    }

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          message: "Image is too large (max 5 MB)",
        });
      }

      if (
        err.code === "LIMIT_UNEXPECTED_FILE" ||
        err.code === "LIMIT_FILE_COUNT"
      ) {
        return res.status(400).json({
          message: "Unexpected file field",
        });
      }

      return res.status(400).json({
        message: "Invalid upload",
      });
    }

    return next(err);
  });
}

module.exports = {
  avatarUpload,
};
