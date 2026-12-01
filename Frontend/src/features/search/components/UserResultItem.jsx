import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

const UserResultItem = ({ user, currentUsername, onToggleFollow }) => {
  const [following, setFollowing] = useState(false);
  const [followError, setFollowError] = useState("");
  const followingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const canFollow = Boolean(
    user &&
    onToggleFollow &&
    currentUsername &&
    user.username !== currentUsername,
  );

  const handleFollowClick = async () => {
    if (!canFollow || following || followingRef.current) {
      return;
    }

    followingRef.current = true;
    setFollowing(true);
    setFollowError("");

    try {
      const result = await onToggleFollow(user.username, !user.isFollowing);
      if (
        mountedRef.current &&
        result &&
        !result.success &&
        !result.ignored &&
        result.message
      ) {
        setFollowError(result.message);
      }
    } finally {
      followingRef.current = false;
      if (mountedRef.current) {
        setFollowing(false);
      }
    }
  };

  return (
    <li className="search-result-item">
      <div className="search-result-row">
        <Link
          className="search-user-link"
          to={`/profile/${encodeURIComponent(user.username)}`}
        >
          <img
            className="search-avatar"
            src={user.profileImage}
            alt={`${user.username}'s avatar`}
          />
          <span className="search-username">{user.username}</span>
        </Link>
        {canFollow && (
          <button
            type="button"
            className={`button primary-button search-follow-btn${user.isFollowing ? " following" : ""}`}
            disabled={following}
            onClick={handleFollowClick}
          >
            {user.isFollowing ? "Unfollow" : "Follow"}
          </button>
        )}
      </div>
      {followError && <p className="search-follow-error">{followError}</p>}
    </li>
  );
};

export default UserResultItem;
