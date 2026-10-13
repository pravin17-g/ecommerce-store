function Loading({ message = "Loading...", compact = false }) {
  return (
    <div className={compact ? "loading loading-compact" : "loading"} role="status">
      <div className="spinner" />
      <p>{message}</p>
    </div>
  );
}

export default Loading;