"use client";

import { useState } from "react";
import { Cookie } from "@/app/types/report";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Separator } from "@/app/components/ui/separator";
import {
  Cookie as CookieIcon,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  Lock,
} from "lucide-react";
import CopyButton from "./shared/CopyButton";

interface CookiesSectionProps {
  cookies: Cookie[];
}

export default function CookiesSection({ cookies }: CookiesSectionProps) {
  const [limit, setLimit] = useState(3);

  if (!cookies?.length) return null;

  const displayedCookies = cookies.slice(0, limit);
  const hasMore = cookies.length > limit;
  const showLess = limit > 3;

  return (
    <Card className="glass">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <CookieIcon className="h-4 w-4 text-primary" />
            Cookies
          </CardTitle>
          <Badge variant="secondary">{cookies.length}</Badge>
        </div>
      </CardHeader>
      <Separator className="mb-3" />
      <CardContent className="space-y-3">
        {displayedCookies.map((cookie, i) => (
          <div
            key={i}
            className="p-4 rounded-lg bg-accent/30 border border-border/50 space-y-3"
          >
            {/* Cookie Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span className="font-medium text-foreground">{cookie.name}</span>
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={cookie.secure ? "success" : "destructive"}
                  className="gap-1"
                >
                  {cookie.secure ? (
                    <Lock className="h-3 w-3" />
                  ) : (
                    <X className="h-3 w-3" />
                  )}
                  {cookie.secure ? "Secure" : "Not Secure"}
                </Badge>
                <Badge
                  variant={cookie.httpOnly ? "info" : "secondary"}
                  className="gap-1"
                >
                  {cookie.httpOnly ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <X className="h-3 w-3" />
                  )}
                  HttpOnly
                </Badge>
              </div>
            </div>

            {/* Cookie Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Domain:</span>
                <span className="text-foreground font-medium">
                  {cookie.domain}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Path:</span>
                <span className="text-foreground font-medium">
                  {cookie.path}
                </span>
              </div>
              {cookie.sameSite && (
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">SameSite:</span>
                  <Badge variant="outline" className="text-xs">
                    {cookie.sameSite}
                  </Badge>
                </div>
              )}
            </div>

            {/* Cookie Value */}
            <div className="flex items-start gap-2">
              <span className="text-muted-foreground text-sm flex-shrink-0">
                Value:
              </span>
              <div className="flex-1 min-w-0 flex items-center gap-2">
                <code className="flex-1 text-xs bg-muted/50 p-2 rounded-md overflow-hidden text-ellipsis whitespace-nowrap text-foreground">
                  {cookie.value}
                </code>
                <CopyButton text={cookie.value} />
              </div>
            </div>
          </div>
        ))}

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
                onClick={() => setLimit(3)}
                className="text-primary hover:text-primary ml-auto"
              >
                <ChevronUp className="h-4 w-4 mr-1" />
                Show Less
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
