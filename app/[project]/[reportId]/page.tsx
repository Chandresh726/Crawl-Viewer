"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, AlertCircle, FileBarChart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ReportStructure, ReportData } from "@/app/types/report";
import Header from "@/app/components/Header";
import Sidebar from "@/app/components/Sidebar";
import ResizableDivider from "@/app/components/ResizableDivider";
import ReportDataViewer from "@/app/components/ReportViewer";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent } from "@/app/components/ui/card";

export default function ReportPage() {
  const params = useParams();
  const router = useRouter();
  const [reportStructure, setReportStructure] =
    useState<ReportStructure | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState<ReportData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFileLoading, setIsFileLoading] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const { project, reportId } = params as { project: string; reportId: string };
  const basePath = `${project}/${reportId}`;

  const loadFolderResult = async (folderPath: string) => {
    try {
      setIsFileLoading(true);
      setFileContent(null);
      const resultPath = `${folderPath}/result.json`;
      const response = await fetch(
        `/api/reports/content?path=${encodeURIComponent(resultPath)}`,
      );
      const data = await response.json();

      if (!response.ok) {
        setFileContent(null);
        setSelectedFolder(folderPath);
        return;
      }

      setFileContent(data);
      setSelectedFolder(folderPath);
    } catch {
      setFileContent(null);
      setSelectedFolder(folderPath);
    } finally {
      setIsFileLoading(false);
    }
  };

  useEffect(() => {
    const fetchStructure = async () => {
      if (reportStructure) {
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch(
          `/api/reports/${project}/${reportId}/structure`,
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to load report structure");
        }

        setReportStructure(data);
        loadFolderResult(basePath);
      } catch {
        setError("Failed to load report structure. Please try again.");
        setReportStructure(null);
      } finally {
        setIsLoading(false);
      }
    };

    if (project && reportId) {
      fetchStructure();
    }
  }, [project, reportId, reportStructure, basePath]);

  useEffect(() => {
    if (isFileLoading) {
      setIsMobileOpen(false);
    }
  }, [isFileLoading]);

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen animated-gradient">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="glass shadow-layered-lg max-w-md w-full mx-4">
            <CardContent className="p-8 text-center">
              <div className="p-4 rounded-full bg-destructive/10 w-fit mx-auto mb-4">
                <AlertCircle className="w-12 h-12 text-destructive" />
              </div>
              <h1 className="text-xl font-semibold text-foreground mb-2">
                Failed to load report
              </h1>
              <p className="text-muted-foreground mb-6">
                Unable to load the report structure. Please check your
                connection and try again.
              </p>
              <Button
                onClick={() => router.push("/")}
                className="spider-gradient text-white"
              >
                Go Home
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Header
        project={project}
        reportId={reportId}
        isMobileOpen={isMobileOpen}
        onMobileToggle={() => setIsMobileOpen(!isMobileOpen)}
      />

      <div className="flex w-full mt-14">
        <AnimatePresence mode="wait">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Sidebar
              width={sidebarWidth}
              isLoading={isLoading}
              reportStructure={reportStructure}
              basePath={basePath}
              selectedFolder={selectedFolder}
              onFolderSelect={loadFolderResult}
              isMobileOpen={isMobileOpen}
              onMobileToggle={() => setIsMobileOpen(!isMobileOpen)}
            />
          </motion.div>
        </AnimatePresence>

        <ResizableDivider onResize={setSidebarWidth} />

        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="flex-1 overflow-auto h-[calc(100vh-3.5rem)] bg-background"
        >
          <AnimatePresence mode="wait">
            {isFileLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-center h-full"
              >
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="w-10 h-10 text-primary animate-spin" />
                  <p className="text-muted-foreground">Loading report...</p>
                </div>
              </motion.div>
            ) : selectedFolder ? (
              <motion.div
                key="content"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-7xl mx-auto"
              >
                {fileContent ? (
                  <ReportDataViewer data={fileContent} />
                ) : (
                  <div className="m-4">
                    <Card className="glass">
                      <CardContent className="p-12 text-center">
                        <div className="p-4 rounded-full bg-muted w-fit mx-auto mb-4">
                          <FileBarChart className="w-12 h-12 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">
                          No Results Found
                        </h3>
                        <p className="text-muted-foreground">
                          This folder doesn&apos;t have any results to display
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center h-full text-muted-foreground"
              >
                Select a folder from the sidebar to view its results
              </motion.div>
            )}
          </AnimatePresence>
        </motion.main>
      </div>
    </div>
  );
}
