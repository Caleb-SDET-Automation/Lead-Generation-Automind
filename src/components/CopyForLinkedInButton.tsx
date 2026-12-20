"use client";

import { useState } from "react";
import { canCopyForLinkedIn, toLinkedInPlainText } from "@/lib/draft-export";

/**
 * Copies approved text to the clipboard for MANUAL pasting. There is no
 * LinkedIn send/post action. Disabled until a human approves the draft.
 */
export function CopyForLinkedInButton({
  text,
  status,
}: {
  text: string;
  status: string;
}) {
  const [copied, setCopied] = useState(false);
  const allowed = canCopyForLinkedIn(status);

  async function copy() {
    if (!canCopyForLinkedIn(status)) return;
    try {
      await navigator.clipboard.writeText(toLinkedInPlainText(text));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      className="btn"
      onClick={copy}
      disabled={!allowed}
      title={
        allowed
          ? "Copies plain text. Paste into LinkedIn yourself."
          : "Approve this draft before copying."
      }
    >
      {copied ? "Copied" : "Copy for LinkedIn"}
    </button>
  );
}
