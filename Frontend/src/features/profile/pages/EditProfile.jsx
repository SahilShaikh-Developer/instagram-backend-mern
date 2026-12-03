import { useRef } from "react";
import { Link, useNavigate } from "react-router";
import Nav from "../../shared/components/Nav";
import { useEditProfile } from "../hooks/useEditProfile";
import "../style/editProfile.scss";

const EditProfile = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const {
    user,
    bio,
    setBio,
    file,
    previewUrl,
    fileError,
    saveError,
    saving,
    canSave,
    selectFile,
    clearFile,
    handleSave,
  } = useEditProfile();

  if (!user) {
    return null;
  }

  const profilePath = `/profile/${encodeURIComponent(user.username)}`;

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] ?? null;
    const accepted = selectFile(selected);
    if (!accepted && fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClearFile = () => {
    clearFile();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await handleSave();
    if (result.success) {
      navigate(profilePath);
    }
  };

  return (
    <main className="edit-profile-page">
      <Nav />
      <section className="edit-profile-container">
        <h1>Edit profile</h1>

        <form className="edit-profile-form" onSubmit={handleSubmit}>
          <div className="edit-profile-avatar-section">
            <img
              className="edit-profile-avatar"
              src={previewUrl || user.profileImage}
              alt={`${user.username}'s avatar`}
            />
            <div className="edit-profile-file-controls">
              <label htmlFor="avatar">Profile picture</label>
              <input
                ref={fileInputRef}
                id="avatar"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={saving}
                onChange={handleFileChange}
              />
              <p className="edit-profile-helper">
                JPEG, PNG, WebP or GIF, up to 5 MB
              </p>
              {file && (
                <button
                  type="button"
                  className="edit-profile-clear-btn"
                  disabled={saving}
                  onClick={handleClearFile}
                >
                  Clear selected
                </button>
              )}
              {fileError && <p className="edit-profile-error">{fileError}</p>}
            </div>
          </div>

          <div className="edit-profile-field">
            <label htmlFor="bio">Bio</label>
            <textarea
              id="bio"
              rows={4}
              maxLength={150}
              value={bio}
              disabled={saving}
              onChange={(e) => setBio(e.target.value)}
            />
            <p className="edit-profile-counter">{bio.length}/150</p>
          </div>

          <div className="edit-profile-actions">
            <button
              type="submit"
              className="button primary-button"
              disabled={!canSave}
            >
              {saving ? "Saving..." : "Save"}
            </button>
            <Link className="edit-profile-cancel" to={profilePath}>
              Cancel
            </Link>
          </div>

          {saveError && <p className="edit-profile-error">{saveError}</p>}
        </form>
      </section>
    </main>
  );
};

export default EditProfile;
