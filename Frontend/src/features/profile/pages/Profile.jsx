import { Link, useParams } from "react-router";
import Nav from "../../shared/components/Nav";
import { useProfile } from "../hooks/useProfile";
import "../style/profile.scss";

const Profile = () => {
  const { username } = useParams();
  const { status, profile, posts, error, reload } = useProfile(username);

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
            <p className="profile-posts-count">
              {postsCount} {postsCount === 1 ? "post" : "posts"}
            </p>
            {profile.bio && <p className="profile-bio">{profile.bio}</p>}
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
