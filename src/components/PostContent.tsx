import React from "react";
import Image from "next/image";
import { normalizeContent } from "@/lib/normalize-content";

const IMAGE_BLOCK_REGEX = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)$/;
const UL_LINE = /^\s*[-*•]\s+/;
const OL_LINE = /^\s*\d+[.)]\s+/;
const TABLE_LINE = /^\s*\|.*\|\s*$/;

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

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

type Block =
  | { type: "code"; text: string }
  | { type: "text"; text: string };

/** ``` 코드블록은 빈 줄이 있어도 한 덩어리로 유지하며 블록을 나눕니다. */
function toBlocks(content: string): Block[] {
  const lines = content.split("\n");
  const blocks: Block[] = [];
  let buf: string[] = [];
  let inCode = false;
  const flush = () => {
    const text = buf.join("\n").trim();
    if (text) blocks.push({ type: "text", text });
    buf = [];
  };
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      if (!inCode) {
        flush();
        inCode = true;
        buf = [];
      } else {
        blocks.push({ type: "code", text: buf.join("\n") });
        buf = [];
        inCode = false;
      }
      continue;
    }
    if (inCode) {
      buf.push(line);
      continue;
    }
    if (!line.trim()) {
      flush();
      continue;
    }
    buf.push(line);
  }
  if (inCode) blocks.push({ type: "code", text: buf.join("\n") });
  else flush();
  return blocks;
}

export function PostContent({
  content,
  hideImageUrl,
}: {
  content: string;
  /** 상단 대표 이미지와 같은 파일이 본문에 또 나오면 한 번만 건너뜁니다. */
  hideImageUrl?: string | null;
}) {
  const blocks = toBlocks(normalizeContent(content));
  let skipped = false;

  return (
    <div className="space-y-5 text-base leading-8 text-[#222848]">
      {blocks.map((block, idx) => {
        if (block.type === "code") {
          return (
            <pre
              key={idx}
              className="overflow-x-auto border border-[#DCE1F0] bg-[#F3F5FF] p-4 font-mono text-sm leading-7 text-[#11152F]"
            >
              <code>{block.text}</code>
            </pre>
          );
        }

        const trimmed = block.text.trim();
        const imageMatch = trimmed.match(IMAGE_BLOCK_REGEX);
        if (imageMatch) {
          const alt = imageMatch[1].trim() || "본문 참고 화면";
          const src = imageMatch[2].trim();
          if (hideImageUrl && !skipped && src === hideImageUrl) {
            skipped = true;
            return null;
          }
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
            <div key={idx} className="pt-8">
              <h2
                className="pb-2.5 pl-3 text-2xl font-extrabold text-[#11152F]"
                style={{
                  borderLeft: "5px solid #172BDB",
                  borderBottom: "2px solid #11152F",
                }}
              >
                {trimmed.replace(/^#{1,2}\s+/, "")}
              </h2>
            </div>
          );
        }

        const lines = trimmed.split("\n");

        // 표
        if (lines.length >= 2 && lines.every((l) => TABLE_LINE.test(l))) {
          const rows = lines.filter((l) => !/^\s*\|[\s:|-]+\|\s*$/.test(l));
          const [head, ...body] = rows.map(splitRow);
          return (
            <div key={idx} className="overflow-x-auto">
              <table className="w-full border-collapse text-sm leading-6">
                <thead>
                  <tr>
                    {head.map((c, i) => (
                      <th
                        key={i}
                        className="border border-[#DCE1F0] bg-[#F3F5FF] px-3 py-2 text-left font-bold text-[#11152F]"
                      >
                        {renderInline(c)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {body.map((r, ri) => (
                    <tr key={ri}>
                      {r.map((c, ci) => (
                        <td key={ci} className="border border-[#DCE1F0] px-3 py-2 align-top">
                          {renderInline(c)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        // 번호 목록
        if (lines.every((l) => OL_LINE.test(l))) {
          return (
            <ol key={idx} className="list-decimal space-y-2 pl-6 marker:font-bold marker:text-[#172BDB]">
              {lines.map((l, i) => (
                <li key={i}>{renderInline(l.replace(OL_LINE, ""))}</li>
              ))}
            </ol>
          );
        }

        // 글머리 목록
        if (lines.every((l) => UL_LINE.test(l))) {
          return (
            <ul key={idx} className="list-disc space-y-2 pl-6 marker:text-[#172BDB]">
              {lines.map((l, i) => (
                <li key={i}>{renderInline(l.replace(UL_LINE, ""))}</li>
              ))}
            </ul>
          );
        }

        // Q&A: **Q. 질문** 다음 줄 답변
        if (/^\*\*Q\./.test(lines[0])) {
          return (
            <div key={idx} className="space-y-1 border-l-4 border-[#172BDB] bg-[#F3F5FF] px-4 py-3">
              <p>{renderInline(lines[0])}</p>
              {lines.slice(1).map((l, i) => (
                <p key={i} className="text-[#4B5274]">
                  {renderInline(l)}
                </p>
              ))}
            </div>
          );
        }

        return (
          <p key={idx}>
            {lines.map((l, i) => (
              <React.Fragment key={i}>
                {i > 0 && <br />}
                {renderInline(l)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
