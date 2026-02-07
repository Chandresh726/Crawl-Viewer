"use client";

import StorageData from "./shared/StorageData";
import { HardDrive, Database } from "lucide-react";

interface StorageSectionProps {
  storage: {
    localStorage: Record<string, string>;
    sessionStorage: Record<string, string>;
  };
}

export default function StorageSection({ storage }: StorageSectionProps) {
  const hasLocalStorage =
    storage.localStorage && Object.keys(storage.localStorage).length > 0;
  const hasSessionStorage =
    storage.sessionStorage && Object.keys(storage.sessionStorage).length > 0;

  // Don't render if no storage data
  if (!hasLocalStorage && !hasSessionStorage) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <StorageData
        data={hasLocalStorage ? storage.localStorage : null}
        title="Local Storage"
        icon={<HardDrive className="h-4 w-4 text-primary" />}
      />
      <StorageData
        data={hasSessionStorage ? storage.sessionStorage : null}
        title="Session Storage"
        icon={<Database className="h-4 w-4 text-primary" />}
      />
    </div>
  );
}
