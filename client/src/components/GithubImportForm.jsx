export default function GithubImportForm({ username, onUsernameChange, onSubmit, loading, busy }) {
  return (
    <form className="import" onSubmit={onSubmit}>
      <input placeholder="GitHub username (public data only)" value={username} onChange={e => onUsernameChange(e.target.value)} required />
      <button className="primary" disabled={loading || busy}>{loading ? "Loading..." : "Generate"}</button>
    </form>
  );
}
