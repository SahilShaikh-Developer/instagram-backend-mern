import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { useAuth } from "../../auth/hooks/useAuth";
import Nav from "../../shared/components/Nav";
import UserResultItem from "../components/UserResultItem";
import { useUserSearch } from "../hooks/useUserSearch";
import "../style/search.scss";

const Search = () => {
  const { user } = useAuth();
  const currentUsername = user?.username;
  const { query, setQuery, status, users, error, retry, handleToggleFollow } =
    useUserSearch();
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <main className="search-page">
      <Nav />
      <section className="search-container">
        <div className="search-header">
          <h1>Search users</h1>
          <Link className="search-back-link" to="/">
            Back to feed
          </Link>
        </div>

        <input
          ref={inputRef}
          type="text"
          className="search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={50}
          placeholder="Search username"
          aria-label="Search username"
        />

        {status === "idle" && (
          <p className="search-status">Type a username to search</p>
        )}

        {status === "loading" && (
          <p className="search-status">Searching...</p>
        )}

        {status === "error" && (
          <div className="search-status">
            <p className="search-error">{error}</p>
            <button
              type="button"
              className="button primary-button"
              onClick={retry}
            >
              Try again
            </button>
          </div>
        )}

        {status === "success" && users.length === 0 && (
          <p className="search-status">No users found</p>
        )}

        {status === "success" && users.length > 0 && (
          <ul className="search-results">
            {users.map((resultUser) => (
              <UserResultItem
                key={resultUser.username}
                user={resultUser}
                currentUsername={currentUsername}
                onToggleFollow={handleToggleFollow}
              />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
};

export default Search;
