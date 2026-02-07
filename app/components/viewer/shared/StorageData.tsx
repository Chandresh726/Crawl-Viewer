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
import { Separator } from "@/app/components/ui/separator";
import { ChevronDown, ChevronUp, HardDrive } from "lucide-react";
import CopyButton from "./CopyButton";

interface StorageDataProps {
  data: Record<string, string> | null;
  title: string;
  icon?: React.ReactNode;
}

export default function StorageData({ data, title, icon }: StorageDataProps) {
  const [limit, setLimit] = useState(3);

  const entries = data ? Object.entries(data) : [];
  const displayedEntries = entries.slice(0, limit);
  const hasMore = entries.length > limit;
  const showLess = limit > 3;

  return (
    <Card className="glass h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            {icon || <HardDrive className="h-4 w-4 text-primary" />}
            {title}
          </CardTitle>
          <Badge variant="secondary">{entries.length}</Badge>
        </div>
      </CardHeader>
      <Separator className="mb-3" />
      <CardContent>
        {data && entries.length > 0 ? (
          <div className="space-y-3">
            {displayedEntries.map(([key, value], i) => (
              <div
                key={i}
                className="p-3 rounded-lg bg-accent/30 border border-border/50 space-y-1"
              >
                <div className="text-sm font-medium text-foreground truncate">
                  {key}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <code className="flex-1 text-xs text-muted-foreground truncate bg-background/50 px-2 py-1 rounded">
                    {typeof value === "string" ? value : JSON.stringify(value)}
                  </code>
                  <CopyButton
                    text={
                      typeof value === "string" ? value : JSON.stringify(value)
                    }
                  />
                </div>
              </div>
            ))}

            {(hasMore || showLess) && (
              <div className="flex justify-between pt-2 border-t border-border/50">
                {hasMore && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setLimit(limit + 3)}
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
                    onClick={() => setLimit(3)}
                    className="text-primary hover:text-primary ml-auto"
                  >
                    <ChevronUp className="h-4 w-4 mr-1" />
                    Show Less
                  </Button>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">
            No data available.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
