"use client";

import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Separator } from "@/app/components/ui/separator";
import { Zap } from "lucide-react";
import ApiCallCard from "./shared/ApiCallCard";
import { ApiCall } from "@/app/types/report";

interface ApiCallsSectionProps {
  calls: ApiCall[];
}

export default function ApiCallsSection({ calls }: ApiCallsSectionProps) {
  if (!calls?.length) return null;

  return (
    <Card className="glass">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            API Calls
          </CardTitle>
          <Badge variant="secondary">{calls.length}</Badge>
        </div>
      </CardHeader>
      <Separator className="mb-3" />
      <CardContent className="space-y-3">
        {calls.map((call, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: Math.min(i * 0.05, 0.3) }}
          >
            <ApiCallCard call={call} />
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}
