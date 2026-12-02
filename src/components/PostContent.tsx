import React from "react";

export function PostContent({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/).filter((b) => b.trim().length > 0);

  return (
    <div className="space-y-5 text-base leading-8 text-neutral-800">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (trimmed.startsWith("### ")) {
          return (
            <h3 key={idx} className="pt-3 text-lg font-bold text-neutral-900">
              {trimmed.replace(/^###\s+/, "")}
            </h3>
          );
        }
        if (trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
          return (
            <h2
              key={idx}
              className="border-b border-neutral-200 pb-2 pt-5 text-xl font-bold text-neutral-900"
            >
              {trimmed.replace(/^#{1,2}\s+/, "")}
            </h2>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-line">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}
