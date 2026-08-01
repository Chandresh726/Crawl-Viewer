import { promises as fs } from "fs";
import { join } from "path";
import {
  S3Client,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";

const isR2Storage = process.env.STORAGE_TYPE === "r2";

function requireEnvironmentVariable(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required when STORAGE_TYPE=r2`);
  }
  return value;
}

const r2Client = isR2Storage
  ? new S3Client({
      region: "auto",
      endpoint: requireEnvironmentVariable("R2_ENDPOINT"),
      credentials: {
        accessKeyId: requireEnvironmentVariable("R2_ACCESS_KEY_ID"),
        secretAccessKey: requireEnvironmentVariable("R2_SECRET_ACCESS_KEY"),
      },
    })
  : null;
const r2Bucket = isR2Storage
  ? requireEnvironmentVariable("R2_BUCKET")
  : null;

function getR2Client(): S3Client {
  if (!r2Client) {
    throw new Error("R2 storage is not configured");
  }
  return r2Client;
}

function getR2Bucket(): string {
  if (!r2Bucket) {
    throw new Error("R2 storage is not configured");
  }
  return r2Bucket;
}

function isNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const storageError = error as {
    name?: string;
    $metadata?: { httpStatusCode?: number };
  };

  return (
    storageError.name === "NotFound" ||
    storageError.name === "NoSuchKey" ||
    storageError.$metadata?.httpStatusCode === 404
  );
}

export async function readFile(path: string): Promise<string> {
  if (isR2Storage) {
    const r2Key = `crawl-reports/${path}`;
    console.log("Reading R2 file:", r2Key);

    const command = new GetObjectCommand({
      Bucket: getR2Bucket(),
      Key: r2Key,
    });

    try {
      const response = await getR2Client().send(command);
      const content = await response.Body?.transformToString();
      if (!content) throw new Error("Empty content");
      return content;
    } catch (err) {
      console.error("Error reading R2 file:", err);
      throw err;
    }
  } else {
    const fullPath = join(process.cwd(), "..", "crawl-reports", path);
    return fs.readFile(fullPath, "utf-8");
  }
}

export async function fileExists(path: string): Promise<boolean> {
  if (isR2Storage) {
    const r2Key = `crawl-reports/${path}`;
    console.log("Checking R2 file existence:", r2Key);

    const command = new HeadObjectCommand({
      Bucket: getR2Bucket(),
      Key: r2Key,
    });

    try {
      await getR2Client().send(command);
      return true;
    } catch (error) {
      if (isNotFoundError(error)) {
        console.error("File not found in R2:", r2Key);
        return false;
      }
      throw error;
    }
  } else {
    const fullPath = join(process.cwd(), "..", "crawl-reports", path);
    try {
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }
}

export async function listItems(prefix: string = ""): Promise<string[]> {
  if (isR2Storage) {
    const normalizedPrefix = prefix
      ? `crawl-reports/${prefix}/`
      : "crawl-reports/";
    console.log("Listing R2 items with prefix:", normalizedPrefix);

    try {
      const commonPrefixes: string[] = [];
      let continuationToken: string | undefined;

      do {
        const response = await getR2Client().send(
          new ListObjectsV2Command({
            Bucket: getR2Bucket(),
            Prefix: normalizedPrefix,
            Delimiter: "/",
            ContinuationToken: continuationToken,
          }),
        );

        commonPrefixes.push(
          ...(response.CommonPrefixes || [])
            .map((item) => item.Prefix)
            .filter((item): item is string => Boolean(item)),
        );

        continuationToken = response.IsTruncated
          ? response.NextContinuationToken
          : undefined;
      } while (continuationToken);

      if (prefix) {
        const items = commonPrefixes
          .map((itemPrefix) => {
            const prefixParts = itemPrefix.split("/");
            const reportPart = prefixParts.find((part) =>
              part.startsWith("report-"),
            );
            return reportPart || "";
          })
          .filter(Boolean);

        console.log("Filtered report items:", items);
        return items;
      } else {
        const items = commonPrefixes
          .map(
            (itemPrefix) =>
              itemPrefix.split("/").filter(
                (part) => part !== "" && part !== "crawl-reports",
              )[0],
          )
          .filter(Boolean) as string[];

        console.log("Filtered project items:", items);
        return items;
      }
    } catch (error) {
      console.error("R2 listing error:", error);
      throw error;
    }
  } else {
    const fullPath = join(process.cwd(), "..", "crawl-reports", prefix);
    try {
      const items = await fs.readdir(fullPath, { withFileTypes: true });
      return items.map((item) => item.name);
    } catch (error) {
      console.error("Local filesystem listing error:", error);
      return [];
    }
  }
}

export async function listItemsRecursively(
  prefix: string = "",
): Promise<string[]> {
  if (isR2Storage) {
    const normalizedPrefix = prefix
      ? `crawl-reports/${prefix}/`
      : "crawl-reports/";
    console.log("Listing R2 items recursively with prefix:", normalizedPrefix);

    try {
      const objectKeys: string[] = [];
      let continuationToken: string | undefined;

      do {
        const response = await getR2Client().send(
          new ListObjectsV2Command({
            Bucket: getR2Bucket(),
            Prefix: normalizedPrefix,
            ContinuationToken: continuationToken,
          }),
        );

        objectKeys.push(
          ...(response.Contents || [])
            .map((content) => content.Key)
            .filter((key): key is string => Boolean(key)),
        );

        continuationToken = response.IsTruncated
          ? response.NextContinuationToken
          : undefined;
      } while (continuationToken);

      const items = objectKeys
        .map((key) => key.replace(normalizedPrefix, ""))
        .filter((key) => key !== "");

      return items;
    } catch (error) {
      console.error("R2 recursive listing error:", error);
      throw error;
    }
  } else {
    const fullPath = join(process.cwd(), "..", "crawl-reports", prefix);
    try {
      const items: string[] = [];
      const files = await fs.readdir(fullPath, { withFileTypes: true });

      for (const file of files) {
        if (file.isDirectory()) {
          const subItems = await listItemsRecursively(join(prefix, file.name));
          items.push(...subItems);
        } else {
          // Don't include the project and report-id in the path
          const path = join(prefix, file.name);
          const pathParts = path.split(/[\\/]/);
          const relativePath = pathParts.slice(2).join("/"); // Only remove project and report-id
          if (relativePath) {
            items.push(relativePath);
          }
        }
      }

      return items;
    } catch (error) {
      console.error("Local filesystem recursive listing error:", error);
      return [];
    }
  }
}
