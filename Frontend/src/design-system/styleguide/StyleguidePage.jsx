import { useState } from "react";
import "../index.scss";
import "./styleguide.scss";
import {
  Alert,
  Avatar,
  Bookmark,
  Button,
  Check,
  Close,
  Comment,
  Heart,
  Home,
  IconButton,
  Modal,
  PlusSquare,
  Search,
  Send,
  Settings,
  TextField,
  User,
} from "../index";
import {
  avatarSampleSvg,
  colorGroups,
  typeSamples,
} from "./styleguideData";

const iconList = [
  { name: "Home", Icon: Home },
  { name: "Search", Icon: Search },
  { name: "PlusSquare", Icon: PlusSquare },
  { name: "Heart", Icon: Heart },
  { name: "Comment", Icon: Comment },
  { name: "Bookmark", Icon: Bookmark },
  { name: "Send", Icon: Send },
  { name: "User", Icon: User },
  { name: "Settings", Icon: Settings },
  { name: "Close", Icon: Close },
  { name: "Check", Icon: Check },
  { name: "Alert", Icon: Alert },
];

const StyleguidePage = () => {
  const [liked, setLiked] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [captionValue, setCaptionValue] = useState("Evening reflections along the harbor");
  const [handleValue, setHandleValue] = useState("kiran.studio");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalReply, setModalReply] = useState("");

  return (
    <div data-ds="" data-theme="dark">
      <div className="ds-ambient-bg" aria-hidden="true" />
      <main className="ds-styleguide">
        <header className="ds-sg-hero">
          <span className="ds-sg-wordmark">insta glass system</span>
          <h1 className="ds-sg-hero-title">Dark Blue Glassmorphism</h1>
          <p className="ds-sg-hero-copy">
            Centralized CSS tokens, tiered blur surfaces, and accessible UI primitives built for the social app redesign.
          </p>
          <div className="ds-sg-hero-actions">
            <Button
              onClick={() => setModalOpen(true)}
              leftIcon={<Comment size={18} />}
            >
              Open Modal Demo
            </Button>
            <Button variant="secondary" leftIcon={<Search size={18} />}>
              Explore Tokens
            </Button>
          </div>
        </header>

        <section className="ds-sg-section">
          <div className="ds-sg-section-head">
            <h2>Color Palette</h2>
            <p>Primitive hex and alpha steps sit beneath semantic tokens scoped for dark theme composition.</p>
          </div>
          <div className="ds-sg-swatch-groups">
            {colorGroups.map((group) => (
              <div key={group.title}>
                <h3 className="ds-sg-group-title">{group.title}</h3>
                <div className="ds-sg-swatch-grid">
                  {group.items.map((item) => (
                    <div key={item.token} className="ds-surface ds-sg-swatch">
                      <div
                        className="ds-sg-swatch-chip"
                        style={{ backgroundColor: item.cssVar }}
                      />
                      <div className="ds-sg-swatch-meta">
                        <span className="ds-sg-swatch-label">{item.label}</span>
                        <span className="ds-sg-token-name">{item.token}</span>
                        <span className="ds-sg-token-value">{item.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="ds-sg-section">
          <div className="ds-sg-section-head">
            <h2>Typography Scale</h2>
            <p>Plus Jakarta Sans paired with a balanced 1.2 to 1.65 rhythm.</p>
          </div>
          <div className="ds-sg-type-list">
            {typeSamples.map((entry) => (
              <div key={entry.role} className="ds-surface ds-sg-type-row">
                <span className="ds-sg-type-meta">
                  {entry.role} ({entry.meta})
                </span>
                <p className={entry.className}>{entry.sample}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="ds-sg-section">
          <div className="ds-sg-section-head">
            <h2>Glass vs. Surface Tiers</h2>
            <p>Frosted blur is reserved for overlays and navigation chrome, while repeated feed items use lightweight translucent surfaces.</p>
          </div>
          <div className="ds-sg-tiers-grid">
            <div className="ds-surface ds-sg-tier-card">
              <h3>Surface</h3>
              <p>No backdrop-filter. Intended for feed posts, profile grids, and repeated cards.</p>
            </div>
            <div className="ds-glass ds-glass--subtle ds-sg-tier-card">
              <h3>Glass Subtle</h3>
              <p>12px blur for lightweight chips and secondary floating panels.</p>
            </div>
            <div className="ds-glass ds-glass--medium ds-sg-tier-card">
              <h3>Glass Medium</h3>
              <p>20px blur with top-left cyan edge for desktop sidebar and top bars.</p>
            </div>
            <div className="ds-glass ds-glass--strong ds-sg-tier-card">
              <h3>Glass Strong</h3>
              <p>28px blur with elevated fallback for modals and focused popovers.</p>
            </div>
          </div>
        </section>

        <section className="ds-sg-section">
          <div className="ds-sg-section-head">
            <h2>Buttons</h2>
            <p>Accessible primary fills, glass secondary controls, ghost actions, and danger confirmations across three sizes.</p>
          </div>
          <div className="ds-sg-button-matrix">
            <div className="ds-sg-row">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
            </div>
            <div className="ds-sg-row">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button leftIcon={<PlusSquare size={18} />}>Create</Button>
              <Button variant="secondary" rightIcon={<Send size={16} />}>
                Share
              </Button>
            </div>
            <div className="ds-sg-row">
              <Button loading>Saving post</Button>
              <Button disabled>Disabled</Button>
              <Button variant="secondary" disabled>
                Secondary Disabled
              </Button>
            </div>
          </div>
        </section>

        <section className="ds-sg-section">
          <div className="ds-sg-section-head">
            <h2>Icons and Icon Buttons</h2>
            <p>Twelve single-stroke inline SVG icons with accessible 40px minimum hit areas (44px on mobile).</p>
          </div>
          <div className="ds-sg-icons-grid">
            {iconList.map((entry) => {
              const IconComponent = entry.Icon;
              return (
                <div key={entry.name} className="ds-surface ds-sg-icon-tile">
                  <IconComponent size={20} />
                  <span>{entry.name}</span>
                </div>
              );
            })}
          </div>
          <div className="ds-sg-row">
            <IconButton
              aria-label={liked ? "Unlike preview post" : "Like preview post"}
              pressed={liked}
              active={liked}
              tone="like"
              variant="glass"
              onClick={() => setLiked((prev) => !prev)}
            >
              <Heart filled={liked} size={20} />
            </IconButton>
            <IconButton
              aria-label="Open modal from icon"
              variant="glass"
              onClick={() => setModalOpen(true)}
            >
              <Comment size={20} />
            </IconButton>
            <IconButton
              aria-label={bookmarked ? "Remove bookmark" : "Save post"}
              pressed={bookmarked}
              active={bookmarked}
              variant="ghost"
              size="sm"
              onClick={() => setBookmarked((prev) => !prev)}
            >
              <Bookmark filled={bookmarked} size={20} />
            </IconButton>
            <IconButton aria-label="Account settings" variant="glass" size="lg">
              <Settings size={20} />
            </IconButton>
          </div>
        </section>

        <section className="ds-sg-section">
          <div className="ds-sg-section-head">
            <h2>Text Fields</h2>
            <p>Associated labels, assistive hints, inline errors with accessible contrast, disabled states, and counters.</p>
          </div>
          <div className="ds-sg-fields-grid">
            <TextField
              label="Username"
              value={handleValue}
              onChange={(event) => setHandleValue(event.target.value)}
              placeholder="Enter handle"
            />
            <TextField
              label="Profile link"
              hint="Shown beneath your profile bio."
              defaultValue="https://blueglass.example/kiran"
            />
            <TextField
              label="Display email"
              error="Please use a valid account email address."
              defaultValue="kiran@"
            />
            <TextField
              label="Account role"
              disabled
              defaultValue="Creator account (read-only)"
            />
            <TextField
              label="Bio"
              multiline
              maxLength={150}
              value={captionValue}
              onChange={(event) => setCaptionValue(event.target.value)}
              counter={`${captionValue.length}/150`}
            />
          </div>
        </section>

        <section className="ds-sg-section">
          <div className="ds-sg-section-head">
            <h2>Avatars</h2>
            <p>Five sizes from xs to xl supporting loaded images, deterministic initials fallbacks, and an optional cyan ring.</p>
          </div>
          <div className="ds-sg-avatar-row">
            <Avatar size="xs" name="Ananya Rao" />
            <Avatar size="sm" name="Dev Patel" />
            <Avatar size="md" src={avatarSampleSvg} alt="Kiran Sharma" />
            <Avatar size="lg" src={avatarSampleSvg} alt="Kiran Sharma highlighted" ring />
            <Avatar size="xl" name="Mira Nair" ring />
          </div>
        </section>

        <section className="ds-sg-section">
          <div className="ds-sg-section-head">
            <h2>Modal and Focus Guidance</h2>
            <p>Dialogs portal to document.body with Backdrop-only close, Escape support, scroll lock, and automatic focus restoration.</p>
          </div>
          <div className="ds-sg-modal-demo">
            <Button variant="secondary" onClick={() => setModalOpen(true)}>
              Launch Sample Dialog
            </Button>
            <ul className="ds-sg-guidance-list">
              <li className="ds-surface">
                Press Tab to move across controls and verify high-contrast cyan focus-visible outlines appear immediately.
              </li>
              <li className="ds-surface">
                Reduced motion media rules collapse transitions and spinner rotation automatically inside the design scope.
              </li>
            </ul>
          </div>
        </section>

        <section className="ds-sg-section">
          <div className="ds-sg-section-head">
            <h2>Composed Application Preview</h2>
            <p>Static preview pairing a glass navigation rail with a feed post card built exclusively from system primitives.</p>
          </div>
          <div className="ds-sg-composed">
            <aside className="ds-glass ds-glass--medium ds-sg-mock-nav" aria-label="Mock navigation">
              <span className="ds-sg-mock-brand">Glassgram</span>
              <ul className="ds-sg-mock-nav-list">
                <li className="ds-sg-mock-nav-link ds-sg-mock-nav-link--active">
                  <Home size={18} />
                  <span>Home</span>
                </li>
                <li className="ds-sg-mock-nav-link">
                  <Search size={18} />
                  <span>Search</span>
                </li>
                <li className="ds-sg-mock-nav-link">
                  <PlusSquare size={18} />
                  <span>Create</span>
                </li>
                <li className="ds-sg-mock-nav-link">
                  <User size={18} />
                  <span>Profile</span>
                </li>
                <li className="ds-sg-mock-nav-link">
                  <Settings size={18} />
                  <span>Settings</span>
                </li>
              </ul>
            </aside>

            <article className="ds-surface ds-sg-mock-post">
              <div className="ds-sg-mock-post-header">
                <div className="ds-sg-mock-author">
                  <Avatar size="md" src={avatarSampleSvg} alt="kiran.studio avatar" ring />
                  <div className="ds-sg-mock-author-meta">
                    <strong>kiran.studio</strong>
                    <span>2 hours ago</span>
                  </div>
                </div>
                <Button variant="secondary" size="sm">
                  Following
                </Button>
              </div>

              <div className="ds-sg-mock-media">
                <span className="ds-sg-mock-media-label">
                  Deep navy gradient placeholder frame
                </span>
              </div>

              <div className="ds-sg-mock-actions">
                <div className="ds-sg-mock-actions-left">
                  <IconButton
                    aria-label={liked ? "Unlike mock post" : "Like mock post"}
                    pressed={liked}
                    active={liked}
                    tone="like"
                    onClick={() => setLiked((prev) => !prev)}
                  >
                    <Heart filled={liked} size={20} />
                  </IconButton>
                  <IconButton
                    aria-label="Open preview comments"
                    onClick={() => setModalOpen(true)}
                  >
                    <Comment size={20} />
                  </IconButton>
                  <IconButton aria-label="Share mock post">
                    <Send size={20} />
                  </IconButton>
                </div>
                <IconButton
                  aria-label={bookmarked ? "Unsave mock post" : "Save mock post"}
                  pressed={bookmarked}
                  active={bookmarked}
                  onClick={() => setBookmarked((prev) => !prev)}
                >
                  <Bookmark filled={bookmarked} size={20} />
                </IconButton>
              </div>

              <p className="ds-sg-mock-caption">
                Midnight harbor lighting tests inside the new surface card layout.
              </p>
            </article>
          </div>
        </section>
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Comments Preview"
        size="md"
      >
        <div className="ds-sg-modal-stack">
          <TextField
            label="Add a note"
            multiline
            maxLength={150}
            value={modalReply}
            onChange={(event) => setModalReply(event.target.value)}
            counter={`${modalReply.length}/150`}
            placeholder="Write a comment to preview dialog layout..."
          />
          <div className="ds-sg-row">
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              Done
            </Button>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default StyleguidePage;
