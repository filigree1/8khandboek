"use client";

import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { setChapterStatusAction } from "./actions";

type Status = "niet_begonnen" | "mee_bezig" | "gelezen";

export function ProgressControls({
  chapterId,
  initialStatus,
}: {
  chapterId: string;
  initialStatus?: Status;
}) {
  const [status, setStatus] = useState<Status>(initialStatus ?? "mee_bezig");
  const [pending, startTransition] = useTransition();

  function toggleRead() {
    const next: Status = status === "gelezen" ? "mee_bezig" : "gelezen";
    setStatus(next);
    startTransition(async () => {
      const res = await setChapterStatusAction(chapterId, next);
      if (!res.ok) setStatus(status); // revert
    });
  }

  const isRead = status === "gelezen";

  return (
    <div className="flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={toggleRead}
        disabled={pending}
        className={cn(
          "inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium transition",
          isRead
            ? "bg-primary/10 text-primary border border-primary"
            : "bg-primary text-primary-foreground hover:bg-primary/90",
        )}
      >
        {isRead && <Check size={16} />}
        {pending ? "Bezig..." : isRead ? "Gemarkeerd als gelezen" : "Markeer als gelezen"}
      </button>
      <span className="text-sm text-muted-foreground">
        {status === "niet_begonnen" && "Nog niet begonnen"}
        {status === "mee_bezig" && "Mee bezig"}
        {status === "gelezen" && "Gelezen"}
      </span>
    </div>
  );
}
