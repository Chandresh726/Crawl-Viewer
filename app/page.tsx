"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Bug, ChevronDown, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/app/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/components/ui/popover";
import { ThemeToggle } from "@/app/components/theme/theme-toggle";

export default function Home() {
  const router = useRouter();
  const [application, setApplication] = useState("");
  const [reportId, setReportId] = useState("");
  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState<string[]>([]);
  const [reports, setReports] = useState<string[]>([]);
  const [openApplication, setOpenApplication] = useState(false);
  const [openReport, setOpenReport] = useState(false);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [loadingReports, setLoadingReports] = useState(false);

  useEffect(() => {
    const fetchApplications = async () => {
      setLoadingApplications(true);
      try {
        const response = await fetch("/api/reports/available");
        const data = await response.json();
        if (response.ok) {
          setApplications(data.projects);
        }
      } catch (error) {
        console.error("Failed to fetch applications:", error);
      } finally {
        setLoadingApplications(false);
      }
    };

    fetchApplications();
  }, []);

  useEffect(() => {
    const fetchReports = async () => {
      if (!application) {
        setReports([]);
        return;
      }

      setLoadingReports(true);
      try {
        const response = await fetch(
          `/api/reports/available?project=${encodeURIComponent(application)}`,
        );
        const data = await response.json();
        if (response.ok) {
          setReports(data.reports);
        }
      } catch (error) {
        console.error("Failed to fetch reports:", error);
      } finally {
        setLoadingReports(false);
      }
    };

    fetchReports();
  }, [application]);

  // Keyboard shortcut handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpenApplication(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (application && reportId) {
      setLoading(true);
      try {
        await new Promise((resolve) => setTimeout(resolve, 300));
        router.push(`/${application}/${reportId}`);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl" />
      </div>

      {/* Theme toggle in top right */}
      <div className="absolute top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="glass shadow-layered-lg border-border/30">
          <CardContent className="p-8">
            {/* Logo and Header */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="flex flex-col items-center mb-8"
            >
              <div className="relative">
                <div className="absolute inset-0 spider-gradient rounded-2xl blur-xl opacity-30" />
                <div className="relative p-4 spider-gradient rounded-2xl shadow-lg">
                  <Bug className="w-10 h-10 text-white" />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-foreground mt-6 tracking-tight">
                Crawl Viewer
              </h1>
              <p className="text-muted-foreground mt-2 text-center">
                Access and analyze application crawl reports
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <kbd className="px-2 py-1 rounded bg-muted border border-border text-[10px] font-mono">
                  {typeof navigator !== "undefined" &&
                  navigator.platform.includes("Mac")
                    ? "⌘"
                    : "Ctrl"}
                </kbd>
                <span>+</span>
                <kbd className="px-2 py-1 rounded bg-muted border border-border text-[10px] font-mono">
                  K
                </kbd>
                <span>to search</span>
              </div>
            </motion.div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Application Selector */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.4 }}
              >
                <label className="block text-sm font-medium text-foreground mb-2">
                  Application
                </label>
                <Popover
                  open={openApplication}
                  onOpenChange={setOpenApplication}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openApplication}
                      className="w-full justify-between h-11 bg-background/50 hover:bg-background/80"
                    >
                      {application || "Select application..."}
                      <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="p-0"
                    align="start"
                    style={{ width: "var(--radix-popover-trigger-width)" }}
                  >
                    <Command>
                      <CommandInput placeholder="Search applications..." />
                      <CommandList>
                        <CommandEmpty>
                          {loadingApplications ? (
                            <div className="flex items-center justify-center py-4">
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                            </div>
                          ) : (
                            "No applications found."
                          )}
                        </CommandEmpty>
                        <CommandGroup>
                          {applications.map((app) => (
                            <CommandItem
                              key={app}
                              value={app}
                              onSelect={() => {
                                setApplication(app);
                                setReportId("");
                                setOpenApplication(false);
                              }}
                              className="cursor-pointer"
                            >
                              {app}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </motion.div>

              {/* Report Selector */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
              >
                <label className="block text-sm font-medium text-foreground mb-2">
                  Report ID
                </label>
                <Popover open={openReport} onOpenChange={setOpenReport}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openReport}
                      disabled={!application}
                      className="w-full justify-between h-11 bg-background/50 hover:bg-background/80 disabled:opacity-50"
                    >
                      {reportId || "Select report..."}
                      <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="p-0"
                    align="start"
                    style={{ width: "var(--radix-popover-trigger-width)" }}
                  >
                    <Command>
                      <CommandInput placeholder="Search reports..." />
                      <CommandList>
                        <CommandEmpty>
                          {loadingReports ? (
                            <div className="flex items-center justify-center py-4">
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                            </div>
                          ) : (
                            "No reports found."
                          )}
                        </CommandEmpty>
                        <CommandGroup>
                          {reports.map((report) => (
                            <CommandItem
                              key={report}
                              value={report}
                              onSelect={() => {
                                setReportId(report);
                                setOpenReport(false);
                              }}
                              className="cursor-pointer"
                            >
                              {report}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </motion.div>

              {/* Submit Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.4 }}
              >
                <Button
                  type="submit"
                  disabled={loading || !application || !reportId}
                  className="w-full h-12 spider-gradient text-white font-medium text-base"
                >
                  {loading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      View Report
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </motion.div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
