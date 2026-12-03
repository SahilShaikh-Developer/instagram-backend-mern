import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { useAuth } from "../../auth/hooks/useAuth";
import Nav from "../../shared/components/Nav";
import { useProfile } from "../hooks/useProfile";
import "../style/profile.scss";

function FollowButton({ isFollowing, onToggleFollow }) {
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

  const handleFollowClick = async () => {
    if (following || followingRef.current) {
      return;
    }

    followingRef.current = true;
    setFollowing(true);
    setFollowError("");

    try {
      const result = await onToggleFollow(!isFollowing);
      if (mountedRef.current && !result.success) {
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
    <div className="profile-follow-action">
      <button
        type="button"
        className="button primary-button"
        disabled={following}
        onClick={handleFollowClick}
      >
        {isFollowing ? "Unfollow" : "Follow"}
      </button>
      {followError && <p className="profile-follow-error">{followError}</p>}
    </div>
  );
}

const Profile = () => {
  const { username } = useParams();
  const { user } = useAuth();
  const { status, profile, posts, error, reload, handleToggleFollow } =
    useProfile(username);

  if (status === "loading") {
    return (
      <main className="profile-page">
        <Nav />
        <p className="profile-status">Loading profile...</p>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="profile-page">
        <Nav />
        <div className="profile-status">
          <p className="profile-error">{error}</p>
          <div className="profile-actions">
            <button
              type="button"
              className="button primary-button"
              onClick={reload}
            >
              Try again
            </button>
            <Link className="profile-back-link" to="/">
              Back to feed
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (status === "notFound") {
    return (
      <main className="profile-page">
        <Nav />
        <div className="profile-status">
          <p>User not found</p>
          <Link className="profile-back-link" to="/">
            Back to feed
          </Link>
        </div>
      </main>
    );
  }

  const postsCount = profile.postsCount ?? posts.length;
  const followersCount = profile.followersCount ?? 0;
  const followingCount = profile.followingCount ?? 0;
  const canFollow = Boolean(user && profile.username !== user.username);
  const isOwnProfile = Boolean(user && profile.username === user.username);

  return (
    <main className="profile-page">
      <Nav />
      <div className="profile-container">
        <header className="profile-header">
          <img
            className="profile-avatar"
            src={profile.profileImage}
            alt={`${profile.username}'s avatar`}
          />
          <div className="profile-info">
            <h1>{profile.username}</h1>
            <div className="profile-counts">
              <p className="profile-posts-count">
                {postsCount} {postsCount === 1 ? "post" : "posts"}
              </p>
              <p className="profile-followers-count">
                {followersCount}{" "}
                {followersCount === 1 ? "follower" : "followers"}
              </p>
              <p className="profile-following-count">
                {followingCount} following
              </p>
            </div>
            {profile.bio && <p className="profile-bio">{profile.bio}</p>}
            {canFollow && (
              <FollowButton
                key={profile.username}
                isFollowing={profile.isFollowing}
                onToggleFollow={handleToggleFollow}
              />
            )}
            {isOwnProfile && (
              <Link
                to="/settings/profile"
                className="button primary-button profile-edit-link"
                style={{ textDecoration: "none" }}
              >
                Edit profile
              </Link>
            )}
            <Link className="profile-back-link" to="/">
              Back to feed
            </Link>
          </div>
        </header>

        {posts.length === 0 ? (
          <p className="profile-empty">No posts yet</p>
        ) : (
          <div className="profile-grid">
            {posts.map((post) => (
              <div className="profile-grid-item" key={post._id}>
                <img
                  src={post.imgUrl}
                  alt={post.caption || `Post by ${profile.username}`}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default Profile;
