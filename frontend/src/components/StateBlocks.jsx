export function LoadingBlock({ label = "Loading..." }) {
  return <div className="professional-card p-4 text-zinc-300">{label}</div>;
}

export function ErrorBlock({ message }) {
  return (
    <div className="rounded-lg border border-red-900/70 bg-red-950/40 p-4 text-sm text-red-100 shadow-[0_16px_36px_rgba(0,0,0,0.28)]">
      {message}
    </div>
  );
}

export function EmptyBlock({ message }) {
  return <div className="professional-card p-4 text-zinc-400">{message}</div>;
}
