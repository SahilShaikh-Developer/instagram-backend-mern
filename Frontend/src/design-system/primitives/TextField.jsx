import { useId } from "react";

const TextField = ({
  label,
  hint,
  error,
  multiline = false,
  disabled = false,
  counter,
  id,
  className = "",
  rows = 3,
  type = "text",
  ref,
  ...rest
}) => {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;

  const describedBy =
    [hint ? hintId : "", error ? errorId : ""].filter(Boolean).join(" ") ||
    undefined;

  const controlClasses = [
    "ds-field__control",
    multiline ? "ds-field__control--multiline" : "",
    error ? "ds-field__control--error" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className ? `ds-field ${className}` : "ds-field"}>
      {label && (
        <label className="ds-field__label" htmlFor={fieldId}>
          {label}
        </label>
      )}

      {multiline ? (
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          disabled={disabled}
          className={controlClasses}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...rest}
        />
      ) : (
        <input
          ref={ref}
          id={fieldId}
          type={type}
          disabled={disabled}
          className={controlClasses}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...rest}
        />
      )}

      {(hint || error || counter !== undefined) && (
        <div className="ds-field__footer">
          {error ? (
            <span id={errorId} className="ds-field__error">
              {error}
            </span>
          ) : hint ? (
            <span id={hintId} className="ds-field__hint">
              {hint}
            </span>
          ) : (
            <span />
          )}
          {counter !== undefined && (
            <span className="ds-field__counter">{counter}</span>
          )}
        </div>
      )}
    </div>
  );
};

export default TextField;
