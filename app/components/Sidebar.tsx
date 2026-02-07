"use client";

import { Loader2, Search } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import FileTree from "./FileTree";
import { ReportStructure } from "@/app/types/report";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import { Input } from "@/app/components/ui/input";
import { cn } from "@/app/lib/utils";

interface SidebarProps {
  width: number;
  isLoading: boolean;
  reportStructure: ReportStructure | null;
  basePath: string;
  selectedFolder: string | null;
  onFolderSelect: (path: string) => void;
  isMobileOpen?: boolean;
  onMobileToggle?: () => void;
}

export default function Sidebar({
  width,
  isLoading,
  reportStructure,
  basePath,
  selectedFolder,
  onFolderSelect,
  isMobileOpen,
  onMobileToggle,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <>
      <motion.aside
        style={{ width: isMobileOpen ? "100%" : width }}
        className={cn(
          "fixed md:relative",
          isMobileOpen ? "left-0" : "-left-full md:left-0",
          "transition-all duration-300 ease-in-out",
          "z-20 md:z-0",
          "flex-shrink-0",
        )}
      >
        <div className="glass h-[calc(100vh-3.5rem)] flex flex-col border-r border-border/50">
          {/* Search Header */}
          <div className="p-3 border-b border-border/50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Filter paths..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 bg-background/50"
              />
            </div>
          </div>

          {/* File Tree */}
          <ScrollArea className="flex-1">
            <div className="p-3">
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : (
                reportStructure && (
                  <FileTree
                    structure={reportStructure}
                    basePath={basePath}
                    onFolderSelect={(path) => {
                      onFolderSelect(path);
                      if (isMobileOpen && onMobileToggle) {
                        onMobileToggle();
                      }
                    }}
                    selectedFolder={selectedFolder}
                    showOnlyFolders={true}
                    searchQuery={searchQuery}
                  />
                )
              )}
            </div>
          </ScrollArea>
        </div>
      </motion.aside>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-10 md:hidden"
          onClick={onMobileToggle}
        />
      )}
    </>
  );
}
