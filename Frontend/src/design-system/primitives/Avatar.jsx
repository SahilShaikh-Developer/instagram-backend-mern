import { useState } from "react";
import { getInitials } from "./avatarUtils";

const Avatar = ({
  src,
  alt = "",
  name = "",
  size = "md",
  ring = false,
  className = "",
}) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;
  const initials = getInitials(name || alt);

  const classes = [
    "ds-avatar",
    `ds-avatar--${size}`,
    ring ? "ds-avatar--ring" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      className={classes}
      role={!showImage && alt ? "img" : undefined}
      aria-label={!showImage && alt ? alt : undefined}
    >
      {showImage ? (
        <img
          className="ds-avatar__img"
          src={src}
          alt={alt}
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span className="ds-avatar__initials" aria-hidden="true">
          {initials}
        </span>
      )}
    </span>
  );
};

export default Avatar;
