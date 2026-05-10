export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="inline-flex items-center gap-2 text-muted-foreground">
        <span className="size-2 rounded-full bg-primary animate-pulse" />
        <span className="size-2 rounded-full bg-primary animate-pulse [animation-delay:120ms]" />
        <span className="size-2 rounded-full bg-primary animate-pulse [animation-delay:240ms]" />
      </div>
    </div>
  );
}
