"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { ReportData } from "@/app/types/report";
import { Card, CardContent } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Link, Zap, FileText, Database } from "lucide-react";
import { motion } from "framer-motion";

interface MetricsSectionProps {
  data: ReportData;
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  children?: React.ReactNode;
  delay?: number;
}

function StatCard({ title, value, icon, children, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Card className="glass h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">
              {title}
            </span>
            <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
              {icon}
            </div>
          </div>
          <div className="text-2xl font-bold text-foreground">{value}</div>
          {children}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function MetricsSection({ data }: MetricsSectionProps) {
  const totalLinks = data.internalLinks.length + data.externalLinks.length;
  const successfulCalls = data.apiCalls.filter(
    (call) =>
      call?.response?.status &&
      call.response.status >= 200 &&
      call.response.status < 300,
  ).length;
  const failedCalls = data.apiCalls.filter(
    (call) =>
      !call?.response?.status ||
      call.response.status < 200 ||
      call.response.status >= 300,
  ).length;

  const totalStorage =
    (data.cookies?.length || 0) +
    Object.keys(data.localStorage || {}).length +
    Object.keys(data.sessionStorage || {}).length;

  const apiChartData = data.apiCalls.length
    ? [
        {
          name: "Success",
          value: successfulCalls,
          color: "hsl(142, 76%, 36%)",
        },
        { name: "Failed", value: failedCalls, color: "hsl(0, 84%, 60%)" },
      ]
    : [{ name: "No Calls", value: 1, color: "hsl(var(--muted))" }];

  const storageData = [
    {
      name: "Cookies",
      value: data.cookies.length,
      color: "hsl(217, 91%, 60%)",
    },
    {
      name: "LocalStorage",
      value: Object.keys(data.localStorage || {}).length,
      color: "hsl(262, 83%, 58%)",
    },
    {
      name: "SessionStorage",
      value: Object.keys(data.sessionStorage || {}).length,
      color: "hsl(38, 92%, 50%)",
    },
  ];

  const formMetrics = {
    postForms: data.forms.filter(
      (form) => form.method?.toUpperCase() === "POST",
    ).length,
    getForms: data.forms.filter(
      (form) => !form.method || form.method?.toUpperCase() === "GET",
    ).length,
    fileUploads: data.forms.filter((form) =>
      form.inputs?.some((input) => input.type === "file"),
    ).length,
    requiredFields: data.forms.reduce(
      (acc, form) =>
        acc + (form.inputs?.filter((input) => input.required)?.length || 0),
      0,
    ),
    optionalFields: data.forms.reduce(
      (acc, form) =>
        acc + (form.inputs?.filter((input) => !input.required)?.length || 0),
      0,
    ),
  };

  const internalPercent =
    totalLinks > 0
      ? Math.round((data.internalLinks.length / totalLinks) * 100)
      : 0;
  const externalPercent =
    totalLinks > 0
      ? Math.round((data.externalLinks.length / totalLinks) * 100)
      : 0;
  const totalFields = formMetrics.requiredFields + formMetrics.optionalFields;
  const requiredPercent =
    totalFields > 0
      ? Math.round((formMetrics.requiredFields / totalFields) * 100)
      : 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
      {/* Links Card */}
      <StatCard
        title="Total Links"
        value={totalLinks}
        icon={<Link className="w-4 h-4" />}
        delay={0}
      >
        <div className="mt-3">
          <div className="h-2 bg-muted rounded-full overflow-hidden flex">
            <div
              className="h-full bg-blue-500 transition-all duration-500"
              style={{ width: `${internalPercent}%` }}
            />
            <div
              className="h-full bg-muted-foreground/30 transition-all duration-500"
              style={{ width: `${externalPercent}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <span>{internalPercent}% Internal</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-muted-foreground/30" />
              <span>{externalPercent}% External</span>
            </div>
          </div>
        </div>
      </StatCard>

      {/* API Calls Card */}
      <StatCard
        title="API Calls"
        value={data.apiCalls.length}
        icon={<Zap className="w-4 h-4" />}
        delay={0.1}
      >
        <div className="flex items-center justify-between mt-2">
          <div className="flex flex-col gap-1">
            {data.apiCalls.length > 0 && (
              <>
                <div className="text-xs flex items-center gap-1.5 text-muted-foreground">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  <span>Success: {successfulCalls}</span>
                </div>
                <div className="text-xs flex items-center gap-1.5 text-muted-foreground">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span>Failed: {failedCalls}</span>
                </div>
              </>
            )}
          </div>
          <div className="w-14 h-14">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={apiChartData}
                  dataKey="value"
                  innerRadius={12}
                  outerRadius={26}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {apiChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </StatCard>

      {/* Forms Card */}
      <StatCard
        title="Forms"
        value={data.forms.length}
        icon={<FileText className="w-4 h-4" />}
        delay={0.2}
      >
        <div className="mt-3 space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Form Fields</span>
            <span>{totalFields}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden flex">
            <div
              className="h-full bg-violet-500"
              style={{ width: `${requiredPercent}%` }}
            />
            <div
              className="h-full bg-violet-300"
              style={{ width: `${100 - requiredPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground gap-2">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-violet-500" />
              <span>Required ({formMetrics.requiredFields})</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-violet-300" />
              <span>Optional ({formMetrics.optionalFields})</span>
            </div>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground pt-1">
            <span>File Uploads</span>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
              {formMetrics.fileUploads}
            </Badge>
          </div>
        </div>
      </StatCard>

      {/* Storage Card */}
      <StatCard
        title="Storage Items"
        value={totalStorage}
        icon={<Database className="w-4 h-4" />}
        delay={0.3}
      >
        <div className="mt-3 space-y-2">
          {storageData.map((item) => (
            <div key={item.name} className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{item.name}</span>
                <span>{item.value}</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width:
                      totalStorage > 0
                        ? `${Math.round((item.value / totalStorage) * 100)}%`
                        : "0%",
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </StatCard>
    </div>
  );
}
