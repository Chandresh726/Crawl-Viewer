"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import { Separator } from "@/app/components/ui/separator";
import {
  ExternalLink,
  Link as LinkIcon,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/app/components/ui/tooltip";
import CopyButton from "./shared/CopyButton";

interface LinksSectionProps {
  links: {
    internal: string[];
    external: string[];
  };
}

interface LinksListProps {
  links: string[];
}

function LinksList({ links }: LinksListProps) {
  const [limit, setLimit] = useState(5);
  const displayedLinks = links.slice(0, limit);
  const hasMore = links.length > limit;
  const showLess = limit > 5;

  return (
    <div className="space-y-2">
      <ScrollArea className={links.length > 5 ? "h-[280px]" : ""}>
        <div className="space-y-1">
          {displayedLinks.map((link, i) => (
            <div
              key={i}
              className="group flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-accent/50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-foreground hover:text-primary truncate block transition-colors"
                    >
                      {link}
                    </a>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-md">
                    <p className="break-all">{link}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <CopyButton text={link} />
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 hover:bg-accent rounded-md transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {(hasMore || showLess) && (
        <div className="flex justify-between pt-2 border-t border-border/50">
          {hasMore && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLimit(limit + 5)}
              className="text-primary hover:text-primary"
            >
              <ChevronDown className="h-4 w-4 mr-1" />
              Show More
            </Button>
          )}
          {showLess && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLimit(5)}
              className="text-primary hover:text-primary ml-auto"
            >
              <ChevronUp className="h-4 w-4 mr-1" />
              Show Less
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default function LinksSection({ links }: LinksSectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card className="glass">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <LinkIcon className="h-4 w-4 text-primary" />
              Internal Links
            </CardTitle>
            <Badge variant="secondary">{links.internal.length}</Badge>
          </div>
        </CardHeader>
        <Separator className="mb-3" />
        <CardContent>
          {links.internal.length > 0 ? (
            <LinksList links={links.internal} />
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No internal links found.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="glass">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <ExternalLink className="h-4 w-4 text-primary" />
              External Links
            </CardTitle>
            <Badge variant="secondary">{links.external.length}</Badge>
          </div>
        </CardHeader>
        <Separator className="mb-3" />
        <CardContent>
          {links.external.length > 0 ? (
            <LinksList links={links.external} />
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No external links found.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
