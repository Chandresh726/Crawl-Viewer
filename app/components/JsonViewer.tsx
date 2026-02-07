"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Define strict types for JSON values
export type JsonPrimitive = string | number | boolean | null;
export type JsonArray = JsonValue[];
export type JsonObject = { [key: string]: JsonValue };
export type JsonValue = JsonPrimitive | JsonArray | JsonObject;

interface JsonViewerProps {
  data: JsonValue;
  level?: number;
  expanded?: boolean;
  isRoot?: boolean;
}

const JsonViewer: React.FC<JsonViewerProps> = ({
  data,
  level = 0,
  expanded = true,
  isRoot = true,
}) => {
  const [isExpanded, setIsExpanded] = useState(expanded);
  const indent = level * 16;

  const getDataType = (value: JsonValue): string => {
    if (Array.isArray(value)) return "array";
    if (value === null) return "null";
    return typeof value;
  };

  const getTypeColor = (type: string): string => {
    const colors: { [key: string]: string } = {
      string: "text-green-600 dark:text-green-400",
      number: "text-blue-600 dark:text-blue-400",
      boolean: "text-purple-600 dark:text-purple-400",
      null: "text-red-500 dark:text-red-400",
      undefined: "text-muted-foreground",
      object: "text-foreground",
      array: "text-foreground",
    };
    return colors[type] || "text-foreground";
  };

  const formatValue = (value: JsonValue): string => {
    const type = getDataType(value);
    if (type === "string") return `"${value}"`;
    if (type === "null") return "null";
    if (type === "undefined") return "undefined";
    return String(value);
  };

  const renderCollapsible = (
    label: string,
    value: JsonValue,
    isArray: boolean = false,
  ) => {
    const isEmpty = isArray
      ? (value as JsonArray).length === 0
      : Object.keys(value as JsonObject).length === 0;
    const bracketColor = "text-muted-foreground";

    if (isEmpty) {
      return (
        <div style={{ marginLeft: `${indent}px` }} className="py-1">
          <span className="text-foreground">{label}</span>
          <span className={bracketColor}>: </span>
          <span className={bracketColor}>{isArray ? "[]" : "{}"}</span>
        </div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{ marginLeft: `${indent}px` }}
      >
        <motion.div
          whileHover={{ backgroundColor: "hsl(var(--accent) / 0.3)" }}
          className="flex items-center py-1 cursor-pointer select-none group rounded-lg px-1"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <span className="w-4 h-4 mr-1 flex items-center justify-center text-muted-foreground group-hover:text-foreground transition-colors">
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </span>
          <span className="text-foreground">{label}</span>
          <span className={bracketColor}>: </span>
          <span className={bracketColor}>{isArray ? "[" : "{"}</span>
          {!isExpanded && (
            <>
              <span className="text-muted-foreground ml-1 text-xs">
                {isArray
                  ? `${(value as JsonArray).length} items`
                  : `${Object.keys(value as JsonObject).length} properties`}
              </span>
              <span className={bracketColor}>{isArray ? "]" : "}"}</span>
            </>
          )}
        </motion.div>
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-l border-border/50 ml-2"
            >
              {isArray
                ? (value as JsonArray).map((item: JsonValue, index: number) => (
                    <div key={index}>
                      {typeof item === "object" && item !== null ? (
                        <JsonViewer
                          data={item}
                          level={level + 1}
                          expanded={true}
                          isRoot={false}
                        />
                      ) : (
                        <div
                          style={{ marginLeft: `${indent + 16}px` }}
                          className="py-1"
                        >
                          <span className={getTypeColor(getDataType(item))}>
                            {formatValue(item)}
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                : Object.entries(value as JsonObject).map(
                    ([key, val]: [string, JsonValue]) => (
                      <div key={key}>
                        {typeof val === "object" && val !== null ? (
                          <JsonViewer
                            data={{ [key]: val }}
                            level={level + 1}
                            expanded={true}
                            isRoot={false}
                          />
                        ) : (
                          <div
                            style={{ marginLeft: `${indent + 16}px` }}
                            className="py-1"
                          >
                            <span className="text-foreground">{key}</span>
                            <span className={bracketColor}>: </span>
                            <span className={getTypeColor(getDataType(val))}>
                              {formatValue(val)}
                            </span>
                          </div>
                        )}
                      </div>
                    ),
                  )}
              <div
                style={{ marginLeft: `${indent}px` }}
                className={bracketColor}
              >
                {isArray ? "]" : "}"}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  if (typeof data !== "object" || data === null) {
    return (
      <div style={{ marginLeft: `${indent}px` }} className="py-1">
        <span className={getTypeColor(getDataType(data))}>
          {formatValue(data)}
        </span>
      </div>
    );
  }

  const entries = Object.entries(data);
  if (entries.length === 0) {
    return (
      <div style={{ marginLeft: `${indent}px` }} className="py-1">
        <span className="text-muted-foreground">
          {Array.isArray(data) ? "[]" : "{}"}
        </span>
      </div>
    );
  }

  if (isRoot) {
    return (
      <div className="font-mono text-xs">
        <div className="text-muted-foreground">{"{"}</div>
        {entries.map(([key, value]) => (
          <div key={key}>
            {typeof value === "object" && value !== null ? (
              renderCollapsible(key, value, Array.isArray(value))
            ) : (
              <div style={{ marginLeft: `${indent + 16}px` }} className="py-1">
                <span className="text-foreground">{key}</span>
                <span className="text-muted-foreground">: </span>
                <span className={getTypeColor(getDataType(value))}>
                  {formatValue(value)}
                </span>
              </div>
            )}
          </div>
        ))}
        <div className="text-muted-foreground">{"}"}</div>
      </div>
    );
  }

  return (
    <>
      {entries.map(([key, value]) => (
        <div key={key}>
          {typeof value === "object" && value !== null ? (
            renderCollapsible(key, value, Array.isArray(value))
          ) : (
            <div style={{ marginLeft: `${indent}px` }} className="py-1">
              <span className="text-foreground">{key}</span>
              <span className="text-muted-foreground">: </span>
              <span className={getTypeColor(getDataType(value))}>
                {formatValue(value)}
              </span>
            </div>
          )}
        </div>
      ))}
    </>
  );
};

export default JsonViewer;
