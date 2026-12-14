import type { ReactNode } from "react";
import Reveal from "@/components/ui/Reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  as?: "h1" | "h2";
  align?: "left" | "center";
}

export default function SectionHeading({
  eyebrow,
  title,
  lead,
  as: Tag = "h2",
  align = "left",
}: SectionHeadingProps) {
  const center = align === "center";
  return (
    <Reveal className={`mb-10 max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      <span className="eyebrow">{eyebrow}</span>
      <Tag className="text-pop mt-4 text-4xl font-semibold leading-[1.05] text-garden-dark sm:text-5xl lg:text-[3.6rem]">
        {title}
      </Tag>
      {lead && (
        <p className="text-pop mt-4 rounded-xl bg-pristine/75 px-3 py-2 text-lg font-medium leading-relaxed text-ink backdrop-blur-[2px]">
          {lead}
        </p>
      )}
    </Reveal>
  );
}
