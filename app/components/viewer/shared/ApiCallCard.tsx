"use client";

import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { ApiCall } from "@/app/types/report";
import { parseUrl } from "@/app/utils/url";
import JsonViewer, { JsonValue } from "@/app/components/JsonViewer";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/app/components/ui/badge";
import { Card } from "@/app/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/app/components/ui/collapsible";
import CopyButton from "./CopyButton";
import { cn } from "@/app/lib/utils";

interface ApiCallCardProps {
  call: ApiCall;
}

export default function ApiCallCard({ call }: ApiCallCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { domain, path, params } = parseUrl(call.url);

  const status = call.response?.status ?? 500;
  const isSuccess = status >= 200 && status < 300;

  const methodColors: Record<string, string> = {
    GET: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    POST: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    PUT: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    DELETE: "bg-red-500/10 text-red-600 dark:text-red-400",
    PATCH: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  };

  const methodColorClass =
    methodColors[call.method] || "bg-muted text-muted-foreground";

  return (
    <Card className="glass overflow-hidden">
      <Collapsible open={expanded} onOpenChange={setExpanded}>
        <CollapsibleTrigger asChild>
          <button className="w-full p-4 flex items-center justify-between gap-3 hover:bg-accent/30 transition-colors text-left">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="hidden md:flex items-center justify-center w-6">
                {expanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
              <Badge
                className={cn("shrink-0 font-mono text-xs", methodColorClass)}
              >
                {call.method}
              </Badge>
              <span className="text-sm font-medium text-foreground truncate">
                {domain}
                {path}
              </span>
            </div>
            <Badge
              variant={isSuccess ? "success" : "destructive"}
              className="shrink-0"
            >
              {call.response?.status || "N/A"}
            </Badge>
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="divide-y divide-border/50"
              >
                {/* Query String */}
                {params && (
                  <div className="p-4 bg-accent/20">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-sm font-medium text-foreground">
                        Query String
                      </h4>
                      <CopyButton text={params} />
                    </div>
                    <div className="bg-background/50 p-3 rounded-lg text-xs">
                      <span className="text-foreground break-all font-mono">
                        {params}
                      </span>
                    </div>
                  </div>
                )}

                {/* Request Headers */}
                <div className="p-4 bg-accent/20">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-sm font-medium text-foreground">
                      Request Headers
                    </h4>
                    <CopyButton text={JSON.stringify(call.headers, null, 2)} />
                  </div>
                  <div className="bg-background/50 p-3 rounded-lg text-xs">
                    <div className="space-y-1 font-mono">
                      {Object.entries(call.headers).map(([key, value], idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="text-muted-foreground min-w-[120px] shrink-0">
                            {key}:
                          </span>
                          <span className="text-primary break-all">
                            {value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Response Headers and Body */}
                {call.response && (
                  <>
                    <div className="p-4 bg-accent/20">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-sm font-medium text-foreground">
                          Response Headers
                        </h4>
                        <CopyButton
                          text={JSON.stringify(
                            call.response?.headers ?? {},
                            null,
                            2,
                          )}
                        />
                      </div>
                      <div className="bg-background/50 p-3 rounded-lg text-xs">
                        <div className="space-y-1 font-mono">
                          {Object.entries(call.response.headers).map(
                            ([key, value], idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <span className="text-muted-foreground min-w-[120px] shrink-0">
                                  {key}:
                                </span>
                                <span className="text-primary break-all">
                                  {value}
                                </span>
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-accent/20">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-sm font-medium text-foreground">
                          Response Body
                        </h4>
                        <CopyButton
                          text={JSON.stringify(
                            call.response?.body || {},
                            null,
                            2,
                          )}
                        />
                      </div>
                      <div className="bg-background/50 p-3 rounded-lg text-xs overflow-auto max-h-[400px]">
                        <JsonViewer
                          data={(call.response?.body as JsonValue) ?? {}}
                        />
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
