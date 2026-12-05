export default function Header({ user, onSignIn, onSignOut }) {
  return (
    <header className="top">
      <h1>Portfolio Generator</h1>
      <p>Start from a public GitHub profile or type your details. Edit anything, then download a single page you can host anywhere.</p>
      <div className="acct">
        {user ? (
          <>
            <span>{user.email}</span>
            <button className="ghost" onClick={onSignOut}>Sign out</button>
          </>
        ) : (
          <button className="ghost" onClick={onSignIn}>Sign in</button>
        )}
      </div>
    </header>
  );
}
