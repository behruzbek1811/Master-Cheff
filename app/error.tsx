"use client";
export default function Error({ reset }: { reset: () => void }) {
  return <div className="card mx-auto mt-10 max-w-md text-center"><h2 className="text-lg font-bold">Something went wrong</h2><p className="my-3 text-sm text-muted">Your saved progress is not affected.</p><button className="btn-primary" onClick={reset}>Try again</button></div>;
}
