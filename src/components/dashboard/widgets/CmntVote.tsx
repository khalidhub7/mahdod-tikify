import { memo } from "react";

import { AspectRatio } from "@/components/ui/shadcn/aspect-ratio";

type CmntVoteProps = {
  optionA?: string;
  optionB?: string;

  optionACount?: number;
  optionBCount?: number;
};

const CmntVote = memo(
  ({
    optionA = "💙",
    optionB = "💚",
    optionACount = 0,
    optionBCount = 0,
  }: CmntVoteProps) => (
    <AspectRatio ratio={4 / 1} className="w-full rounded-lg bg-transparent">
      <div
        className={`
          w-full h-full
          bg-taupe-800/20 shadow-md rounded-xl
          flex items-center justify-around
          `}
      >
        <div className="font-semibold text-white">
          {optionA} x {optionACount}
        </div>
        <div className="font-semibold text-white">
          {optionB} x {optionBCount}
        </div>
      </div>
    </AspectRatio>
  ),
);

// default sizes used in canvas
const CmntVoteMeta = {
  defaultSize: { w: 240, "aspect-ratio": "4/1" },
};

export { CmntVote, CmntVoteMeta };
