"use client";

import CopyButton from "./CopyButton";
import { Button } from "@/app/components/ui/button";
import { ExternalLink } from "lucide-react";

interface LinksListProps {
  links: string[];
  limit: number;
  setLimit: (value: number) => void;
}

export default function LinksList({ links, limit, setLimit }: LinksListProps) {
  return (
    <div className="space-y-1">
      {links.slice(0, limit).map((link, i) => (
        <div
          key={i}
          className="flex items-center gap-2 p-2 rounded-lg hover:bg-accent/50 transition-colors group"
        >
          <ExternalLink className="w-3 h-3 text-muted-foreground flex-shrink-0" />
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 truncate text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            {link}
          </a>
          <CopyButton text={link} />
        </div>
      ))}
      <div className="flex gap-2 pt-2">
        {links.length > limit && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLimit(limit + 10)}
            className="text-primary hover:text-primary/80"
          >
            Show More
          </Button>
        )}
        {limit > 5 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLimit(5)}
            className="text-muted-foreground"
          >
            Show Less
          </Button>
        )}
      </div>
    </div>
  );
}
