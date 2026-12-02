import React from "react";
import Image from "next/image";

const IMAGE_BLOCK_REGEX = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)$/;

/**
 * 인라인 마크다운(**굵게**, `코드`)을 안전하게 React 노드로 렌더링합니다.
 */
function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, i) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={i} className="font-bold text-[#11152F]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={i}
          className="border border-[#DCE1F0] bg-[#F3F5FF] px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-[#172BDB]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{token}</React.Fragment>;
  });
}

export function PostContent({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/).filter((b) => b.trim().length > 0);

  return (
    <div className="space-y-5 text-base leading-8 text-[#222848]">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        const imageMatch = trimmed.match(IMAGE_BLOCK_REGEX);
        if (imageMatch) {
          const alt = imageMatch[1].trim() || "본문 참고 화면";
          const src = imageMatch[2].trim();
          return (
            <figure key={idx} className="my-7 space-y-2">
              <div className="overflow-hidden border border-[#DCE1F0] bg-[#F3F5FF]">
                <Image
                  src={src}
                  alt={alt}
                  width={1200}
                  height={675}
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="h-auto w-full object-cover"
                />
              </div>
              <figcaption className="text-center text-xs font-medium text-[#4B5274]">
                {alt}
              </figcaption>
            </figure>
          );
        }
        if (trimmed.startsWith("### ")) {
          return (
            <h3 key={idx} className="pt-3 text-lg font-bold text-[#11152F]">
              {trimmed.replace(/^###\s+/, "")}
            </h3>
          );
        }
        if (trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
          return (
            <h2
              key={idx}
              className="border-b border-[#DCE1F0] pb-2 pt-4 text-xl font-extrabold text-[#11152F]"
            >
              {trimmed.replace(/^#{1,2}\s+/, "")}
            </h2>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-line">
            {renderInline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}
