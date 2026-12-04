const tracks = ['Beginner', 'Intermediate', 'Advanced', 'Reading & Reviewing'];

export function App() {
  return (
    <main className="app">
      <h1>react-4-reel</h1>
      <p>Learn to read React: good and bad versions, side by side.</p>
      <h2>Tracks</h2>
      <ul>
        {tracks.map((track) => (
          <li key={track}>{track}</li>
        ))}
      </ul>
    </main>
  );
}
