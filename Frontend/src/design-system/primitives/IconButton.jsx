const IconButton = ({
  "aria-label": ariaLabel,
  variant = "ghost",
  size = "md",
  active = false,
  tone = "accent",
  pressed,
  type = "button",
  className = "",
  ref,
  children,
  ...rest
}) => {
  const isActive = Boolean(active || pressed);
  const activeClass = isActive
    ? tone === "like"
      ? "ds-icon-btn--like"
      : "ds-icon-btn--active"
    : "";

  const classes = [
    "ds-icon-btn",
    `ds-icon-btn--${variant}`,
    `ds-icon-btn--${size}`,
    activeClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      aria-pressed={pressed !== undefined ? Boolean(pressed) : undefined}
      className={classes}
      {...rest}
    >
      {children}
    </button>
  );
};

export default IconButton;
