// Sits inside the workspace layout, so the sidebar stays while a page loads.
export default function LearnWorkspaceLoading() {
  return (
    <div role="status" aria-live="polite" aria-label="กำลังโหลด" className="mx-auto max-w-4xl animate-pulse">
      <span className="sr-only">กำลังโหลด</span>
      <div className="h-8 w-56 max-w-[70vw] rounded bg-paper-dim" />
      <div className="mt-2 h-4 w-72 max-w-full rounded bg-paper-dim" />
      <div className="mt-8 h-24 rounded-2xl bg-paper-dim" />
      <div className="mt-4 h-64 rounded-2xl bg-paper-dim" />
    </div>
  );
}
