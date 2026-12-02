import React from "react";
import Image from "next/image";

const IMAGE_BLOCK_REGEX = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)$/;

export function PostContent({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/).filter((b) => b.trim().length > 0);

  return (
    <div className="space-y-5 text-base leading-8 text-neutral-800">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        const imageMatch = trimmed.match(IMAGE_BLOCK_REGEX);
        if (imageMatch) {
          const alt = imageMatch[1].trim() || "본문 참고 이미지";
          const src = imageMatch[2].trim();
          return (
            <figure key={idx} className="my-6 space-y-2">
              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
                <Image
                  src={src}
                  alt={alt}
                  width={1200}
                  height={675}
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="h-auto w-full object-cover"
                />
              </div>
              <figcaption className="text-center text-xs text-neutral-500">
                {alt}
              </figcaption>
            </figure>
          );
        }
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
