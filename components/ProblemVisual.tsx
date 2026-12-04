import Image from "next/image";
import type { Problem } from "@/lib/problems";
import { ProblemArt } from "./ProblemArt";
import { TINT_BG } from "./tints";

/**
 * The problem's picture: a photo-style illustration when one exists,
 * otherwise the drawn SVG on a soft tint. Fills its parent box, which
 * must set the height and `relative`.
 */
export function ProblemVisual({ problem, sizes, priority }: { problem: Problem; sizes: string; priority?: boolean }) {
  if (problem.image) {
    return (
      <Image
        src={problem.image}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover object-center"
      />
    );
  }
  return (
    <div className={`${TINT_BG[problem.tint]} absolute inset-0 flex items-center justify-center`}>
      <ProblemArt slug={problem.slug} className="h-[70%] w-auto" />
    </div>
  );
}
