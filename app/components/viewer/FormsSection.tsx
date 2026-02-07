"use client";

import { useState } from "react";
import { Form } from "@/app/types/report";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Separator } from "@/app/components/ui/separator";
import { FileText, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/app/lib/utils";

interface FormsSectionProps {
  forms: Form[];
}

export default function FormsSection({ forms }: FormsSectionProps) {
  const [formLimits, setFormLimits] = useState<{ [key: number]: number }>(
    Object.fromEntries((forms || []).map((_, i) => [i, 5])),
  );

  if (!forms?.length) return null;

  const handleShowMore = (formIndex: number) => {
    setFormLimits((prev) => ({
      ...prev,
      [formIndex]: prev[formIndex] + 5,
    }));
  };

  const handleShowLess = (formIndex: number) => {
    setFormLimits((prev) => ({
      ...prev,
      [formIndex]: 5,
    }));
  };

  const methodColors: Record<string, string> = {
    POST: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    GET: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    PUT: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    DELETE: "bg-red-500/10 text-red-600 dark:text-red-400",
  };

  return (
    <Card className="glass">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            Forms
          </CardTitle>
          <Badge variant="secondary">{forms.length}</Badge>
        </div>
      </CardHeader>
      <Separator className="mb-3" />
      <CardContent className="space-y-4">
        {forms.map((form, i) => (
          <div
            key={i}
            className="p-4 rounded-lg bg-accent/30 border border-border/50 space-y-4"
          >
            {/* Form Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-muted-foreground text-sm">Action:</span>
                <span className="text-foreground font-medium text-sm truncate">
                  {form.action || "Not specified"}
                </span>
              </div>
              <Badge
                className={cn(
                  "shrink-0",
                  methodColors[form.method || "GET"] || methodColors.GET,
                )}
              >
                {form.method || "GET"}
              </Badge>
            </div>

            {/* Form Fields */}
            {Array.isArray(form.inputs) && form.inputs.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-foreground">
                    Form Fields
                  </h4>
                  <Badge variant="outline" className="text-xs">
                    {form.inputs.length}
                  </Badge>
                </div>

                <div className="space-y-2">
                  {form.inputs.slice(0, formLimits[i]).map((input, j) => (
                    <div
                      key={j}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 bg-background/50 p-3 rounded-lg"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <Badge
                          variant={input.required ? "destructive" : "secondary"}
                          className="text-[10px] shrink-0"
                        >
                          {input.required ? "Required" : "Optional"}
                        </Badge>
                        <span className="text-sm font-medium text-foreground truncate">
                          {input.name || input.id || "Unnamed field"}
                        </span>
                        <Badge variant="outline" className="text-[10px]">
                          {input.type || "text"}
                        </Badge>
                      </div>
                      {input.value && (
                        <div className="text-xs text-muted-foreground">
                          Default:{" "}
                          <span className="text-foreground">{input.value}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {form.inputs.length > 5 && (
                  <div className="flex justify-between pt-2 border-t border-border/50">
                    {formLimits[i] < form.inputs.length && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleShowMore(i)}
                        className="text-primary hover:text-primary"
                      >
                        <ChevronDown className="h-4 w-4 mr-1" />
                        Show More
                      </Button>
                    )}
                    {formLimits[i] > 5 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleShowLess(i)}
                        className="text-primary hover:text-primary ml-auto"
                      >
                        <ChevronUp className="h-4 w-4 mr-1" />
                        Show Less
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
