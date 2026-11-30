export default function Input({
  label,
  id,
  error,
  hint,
  as = "input",
  className = "",
  children,
  ...rest
}) {
  const inputId = id || rest.name;
  const controlClass = `field__control ${error ? "field__control--error" : ""} ${className}`.trim();

  return (
    <div className="field">
      {label && (
        <label className="field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      {as === "textarea" ? (
        <textarea id={inputId} className={controlClass} {...rest} />
      ) : as === "select" ? (
        <select id={inputId} className={controlClass} {...rest}>
          {children}
        </select>
      ) : (
        <input id={inputId} className={controlClass} {...rest} />
      )}
      {error && <span className="field__error">{error}</span>}
      {!error && hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}
