"use client";

import { Bug, Menu, ChevronLeft, Home } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { Separator } from "@/app/components/ui/separator";
import { ThemeToggle } from "@/app/components/theme/theme-toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/app/components/ui/tooltip";

interface HeaderProps {
  project: string;
  reportId: string;
  isMobileOpen?: boolean;
  onMobileToggle?: () => void;
}

export default function Header({
  project,
  reportId,
  isMobileOpen,
  onMobileToggle,
}: HeaderProps) {
  const router = useRouter();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 glass-strong border-b border-border/50">
      <div className="h-full flex items-center px-2 md:px-4 gap-2 md:gap-4">
        {/* Mobile Sidebar Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onMobileToggle}
          className="md:hidden h-9 w-9"
        >
          {isMobileOpen ? (
            <ChevronLeft className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>

        {/* Logo */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => router.push("/")}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <div className="p-1.5 spider-gradient rounded-lg">
                <Bug className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
            </button>
          </TooltipTrigger>
          <TooltipContent>Go to Home</TooltipContent>
        </Tooltip>

        <Separator orientation="vertical" className="h-6 hidden md:block" />

        {/* Breadcrumb */}
        <div className="flex flex-1 items-center gap-2 md:gap-4 min-w-0 text-sm">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-muted-foreground font-medium whitespace-nowrap hidden sm:inline">
              Application:
            </span>
            <span className="text-foreground font-semibold truncate max-w-[120px] md:max-w-none">
              {project}
            </span>
          </div>

          <Separator orientation="vertical" className="h-4 hidden sm:block" />

          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-muted-foreground font-medium whitespace-nowrap hidden sm:inline">
              Report:
            </span>
            <span className="text-foreground font-semibold truncate max-w-[120px] md:max-w-none">
              {reportId}
            </span>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="default"
                size="sm"
                onClick={() => router.push("/")}
                className="spider-gradient text-white gap-2"
              >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Home</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Return to Home</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
