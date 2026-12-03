import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../../auth/auth.context.jsx";
import { updateMyProfile } from "../services/profile.api";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_FILE_SIZE = 5 * 1024 * 1024;

function getEditProfileErrorMessage(err) {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (!err?.response && (err?.request || err?.code === "ERR_NETWORK")) {
    return "Cannot reach the server. Please try again.";
  }
  return "Something went wrong. Please try again.";
}

export function useEditProfile() {
  const { user, setuser } = useContext(AuthContext);
  const [bio, setBio] = useState(() => user?.bio ?? "");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileError, setFileError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const previewUrlRef = useRef("");
  const savingRef = useRef(false);
  const mountedRef = useRef(true);

  const revokePreviewUrl = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      revokePreviewUrl();
    };
  }, [revokePreviewUrl]);

  const selectFile = useCallback(
    (selectedFile) => {
      if (!selectedFile) {
        revokePreviewUrl();
        setFile(null);
        setPreviewUrl("");
        setFileError("");
        return true;
      }

      if (!ALLOWED_MIME_TYPES.has(selectedFile.type)) {
        revokePreviewUrl();
        setFile(null);
        setPreviewUrl("");
        setFileError("Only JPEG, PNG, WebP or GIF images are allowed");
        return false;
      }

      if (selectedFile.size > MAX_FILE_SIZE) {
        revokePreviewUrl();
        setFile(null);
        setPreviewUrl("");
        setFileError("Image is too large (max 5 MB)");
        return false;
      }

      revokePreviewUrl();
      const nextPreviewUrl = URL.createObjectURL(selectedFile);
      previewUrlRef.current = nextPreviewUrl;
      setFile(selectedFile);
      setPreviewUrl(nextPreviewUrl);
      setFileError("");
      return true;
    },
    [revokePreviewUrl],
  );

  const clearFile = useCallback(() => {
    revokePreviewUrl();
    setFile(null);
    setPreviewUrl("");
    setFileError("");
  }, [revokePreviewUrl]);

  const currentBio = user?.bio ?? "";
  const trimmedBio = bio.trim();
  const hasBioChange = trimmedBio !== currentBio;
  const canSave = Boolean(user) && !saving && (hasBioChange || Boolean(file));

  const handleSave = useCallback(async () => {
    if (!user || savingRef.current) {
      return { success: false, ignored: true };
    }

    const nextBio = bio.trim();
    const bioChanged = nextBio !== (user.bio ?? "");
    const hasFile = Boolean(file);

    if (!bioChanged && !hasFile) {
      return { success: false, ignored: true };
    }

    const formData = new FormData();
    if (bioChanged) {
      formData.append("bio", nextBio);
    }
    if (hasFile) {
      formData.append("avatar", file);
    }

    savingRef.current = true;
    setSaving(true);
    setSaveError("");

    try {
      const data = await updateMyProfile(formData);
      if (mountedRef.current && data?.user) {
        setuser({
          ...data.user,
          bio: data.user.bio ?? "",
        });
      }
      return { success: true };
    } catch (err) {
      const message = getEditProfileErrorMessage(err);
      if (mountedRef.current) {
        setSaveError(message);
      }
      return { success: false, message };
    } finally {
      savingRef.current = false;
      if (mountedRef.current) {
        setSaving(false);
      }
    }
  }, [bio, file, setuser, user]);

  return {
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
  };
}
