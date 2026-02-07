"use client";

import { useState, useMemo } from "react";
import { ReportStructure } from "@/app/types/report";
import { ChevronRight, Folder, FolderOpen, FileBarChart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/app/lib/utils";

interface FolderItemProps {
  name: string;
  path: string;
  structure: ReportStructure;
  isSelected: boolean;
  onSelect: (path: string) => void;
  expandedFolders: Set<string>;
  onToggleExpand: (path: string) => void;
  selectedFolder: string | null;
  searchQuery?: string;
  depth?: number;
}

function FolderItem({
  name,
  path,
  structure,
  isSelected,
  onSelect,
  expandedFolders,
  onToggleExpand,
  selectedFolder,
  searchQuery = "",
  depth = 0,
}: FolderItemProps) {
  const hasSubfolders = Object.values(structure).some(
    (value) => value !== null,
  );
  const isExpanded = expandedFolders.has(path);

  // Filter subfolders based on search query
  const filteredEntries = useMemo(() => {
    return Object.entries(structure)
      .filter(([, value]) => value !== null)
      .filter(([subName]) => {
        if (!searchQuery) return true;
        const fullPath = `${path}/${subName}`;
        return (
          fullPath.toLowerCase().includes(searchQuery.toLowerCase()) ||
          subName.toLowerCase().includes(searchQuery.toLowerCase())
        );
      });
  }, [structure, path, searchQuery]);

  const handleClick = () => {
    onSelect(path);
    if (hasSubfolders) {
      onToggleExpand(path);
    }
  };

  // Auto-expand when searching
  const shouldShow = useMemo(() => {
    if (!searchQuery) return true;
    return (
      path.toLowerCase().includes(searchQuery.toLowerCase()) ||
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      filteredEntries.length > 0
    );
  }, [searchQuery, path, name, filteredEntries.length]);

  if (!shouldShow) return null;

  return (
    <div className="select-none">
      <button
        onClick={handleClick}
        className={cn(
          "flex items-center w-full px-2 py-1.5 rounded-md text-left group transition-colors",
          "hover:bg-accent/50",
          isSelected && "bg-primary/10 text-primary",
        )}
      >
        <div className="flex items-center w-full min-w-0 gap-1">
          <div className="flex-shrink-0 flex items-center">
            {hasSubfolders && (
              <span
                className={cn(
                  "w-4 h-4 flex items-center justify-center transition-transform",
                  isExpanded && "rotate-90",
                )}
              >
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
              </span>
            )}
            {!hasSubfolders && <span className="w-4" />}
            <span className="w-4 h-4 flex items-center justify-center ml-0.5">
              {hasSubfolders ? (
                isExpanded ? (
                  <FolderOpen className="w-4 h-4 text-primary" />
                ) : (
                  <Folder className="w-4 h-4 text-muted-foreground" />
                )
              ) : (
                <FileBarChart className="w-4 h-4 text-muted-foreground" />
              )}
            </span>
          </div>
          <span
            className={cn(
              "text-sm truncate flex-1 ml-1",
              isSelected ? "text-primary font-medium" : "text-foreground",
            )}
          >
            /{name}
          </span>
        </div>
      </button>

      <AnimatePresence>
        {isExpanded && hasSubfolders && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="ml-3 mt-0.5 border-l border-border/50 pl-2"
          >
            {filteredEntries.map(([subName, subStructure]) => {
              const subPath = `${path}/${subName}`;
              return (
                <FolderItem
                  key={subName}
                  name={subName}
                  path={subPath}
                  structure={subStructure as ReportStructure}
                  isSelected={subPath === selectedFolder}
                  onSelect={onSelect}
                  expandedFolders={expandedFolders}
                  onToggleExpand={onToggleExpand}
                  selectedFolder={selectedFolder}
                  searchQuery={searchQuery}
                  depth={depth + 1}
                />
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface FileTreeProps {
  structure: ReportStructure;
  basePath: string;
  onFolderSelect: (path: string) => void;
  selectedFolder?: string | null;
  showOnlyFolders?: boolean;
  searchQuery?: string;
}

export default function FileTree({
  structure,
  basePath,
  onFolderSelect,
  selectedFolder = null,
  showOnlyFolders = true,
  searchQuery = "",
}: FileTreeProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(),
  );

  const handleToggleExpand = (path: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  // Filter root entries based on search
  const filteredRootEntries = useMemo(() => {
    return Object.entries(structure)
      .filter(([, value]) => (showOnlyFolders ? value !== null : true))
      .filter(([name]) => {
        if (!searchQuery) return true;
        return name.toLowerCase().includes(searchQuery.toLowerCase());
      });
  }, [structure, showOnlyFolders, searchQuery]);

  return (
    <div className="text-sm space-y-0.5">
      {/* Root folder */}
      <button
        onClick={() => onFolderSelect(basePath)}
        className={cn(
          "flex items-center w-full px-2 py-1.5 rounded-md text-left group transition-colors",
          "hover:bg-accent/50",
          selectedFolder === basePath && "bg-primary/10 text-primary",
        )}
      >
        <div className="flex items-center w-full min-w-0 gap-1">
          <span className="w-4" />
          <FolderOpen className="w-4 h-4 text-primary" />
          <span
            className={cn(
              "text-sm truncate flex-1 ml-1 font-medium",
              selectedFolder === basePath ? "text-primary" : "text-foreground",
            )}
          >
            /
          </span>
        </div>
      </button>

      {/* Folder structure */}
      {filteredRootEntries.map(([name, subStructure]) => (
        <FolderItem
          key={name}
          name={name}
          path={`${basePath}/${name}`}
          structure={subStructure as ReportStructure}
          isSelected={`${basePath}/${name}` === selectedFolder}
          onSelect={onFolderSelect}
          expandedFolders={expandedFolders}
          onToggleExpand={handleToggleExpand}
          selectedFolder={selectedFolder}
          searchQuery={searchQuery}
        />
      ))}
    </div>
  );
}
