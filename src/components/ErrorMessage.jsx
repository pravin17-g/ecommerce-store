function ErrorMessage({
  message = "Something went wrong.",
  onRetry,
  retryLabel = "Try Again",
  children,
}) {
  return (
    <div className="error-message" role="alert">
      <p>{message}</p>
      {(onRetry || children) && (
        <div className="error-actions">
          {onRetry && (
            <button type="button" className="btn btn-primary" onClick={onRetry}>
              {retryLabel}
            </button>
          )}
          {children}
        </div>
      )}
    </div>
  );
}

export default ErrorMessage;