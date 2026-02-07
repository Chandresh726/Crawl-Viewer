"use client";

import { parseUrl } from "@/app/utils/url";
import { Metadata, ReportData } from "@/app/types/report";
import { downloadJson } from "@/app/utils/download";
import { Download, Globe, Route, Tag } from "lucide-react";
import { Card, CardContent } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/app/components/ui/tooltip";

interface HeaderSectionProps {
  url: string;
  metadata: Metadata;
  data: ReportData;
}

export default function HeaderSection({
  url,
  metadata,
  data,
}: HeaderSectionProps) {
  const { domain, path, params } = parseUrl(url);
  const hasContent =
    metadata?.title || metadata?.description || metadata?.keywords;

  const handleDownload = () => {
    const filename = `${domain}${path.replace(/\//g, "_")}.json`;
    downloadJson(data, filename);
  };

  return (
    <Card className="glass">
      <CardContent className="p-6 space-y-4">
        {/* URL Info */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3 text-lg">
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                <span className="font-semibold text-foreground">Domain:</span>
                <span className="text-muted-foreground">{domain}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-lg">
              <Route className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground">Path:</span>
              <span className="text-muted-foreground break-all">{path}</span>
            </div>
            {params && (
              <div className="text-sm text-muted-foreground">
                <span className="font-medium">Params:</span> {params}
              </div>
            )}
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={handleDownload}
                className="spider-gradient text-white shrink-0"
              >
                <Download className="h-4 w-4 mr-2" />
                Download JSON
              </Button>
            </TooltipTrigger>
            <TooltipContent>Download report as JSON</TooltipContent>
          </Tooltip>
        </div>

        {/* Metadata */}
        {hasContent && (
          <div className="space-y-3 pt-4 border-t border-border/50">
            {metadata.title && (
              <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                <span className="text-sm font-semibold text-muted-foreground shrink-0">
                  Title:
                </span>
                <span className="text-sm text-foreground">
                  {metadata.title}
                </span>
              </div>
            )}
            {metadata.description && (
              <div className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-muted-foreground">
                  Description:
                </span>
                <p className="text-sm text-muted-foreground">
                  {metadata.description}
                </p>
              </div>
            )}
            {metadata.keywords && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-semibold text-muted-foreground">
                    Keywords:
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {metadata.keywords
                    .split(",")
                    .map((keyword: string, i: number) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {keyword.trim()}
                      </Badge>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
