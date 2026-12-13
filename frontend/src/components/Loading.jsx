export default function Loading({ text = "Chargement..." }) {
  return (
    <main className="content-page">
      <p className="loading-state" role="status">{text}</p>
    </main>
  );
}
