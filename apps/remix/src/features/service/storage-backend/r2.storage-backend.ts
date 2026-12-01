import {
  CopyObjectCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
  type _Object,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { ONE_DAY_IN_S } from "@gs/constants";

import type { StorageBackend, StorageObject } from "./types";

const delimiter = "/";

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  /** Public base URL of the bucket; used instead of presigned URLs. */
  publicUrl?: string;
  /** Custom endpoint (tests); defaults to the account's R2 endpoint. */
  endpoint?: string;
}

export function createR2StorageBackend(config: R2Config): StorageBackend {
  const { bucket, publicUrl } = config;
  const client = new S3Client({
    region: "auto",
    endpoint:
      config.endpoint ?? `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });

  const key = (path: string) => path.replace(/^\/+/, "");

  async function head(path: string): Promise<StorageObject> {
    const res = await client.send(
      new HeadObjectCommand({ Bucket: bucket, Key: key(path) }),
    );
    const modified = (res.LastModified ?? new Date()).toISOString();

    return {
      id: res.ETag?.replaceAll('"', "") || key(path),
      name: key(path),
      contentType: res.ContentType || "application/octet-stream",
      size: res.ContentLength ?? 0,
      createTimestamp: modified,
      updateTimestamp: modified,
    };
  }

  function fromListed(object: _Object): StorageObject {
    const modified = (object.LastModified ?? new Date()).toISOString();

    return {
      id: object.ETag?.replaceAll('"', "") || object.Key!,
      name: object.Key!,
      // Not returned by ListObjectsV2; only the single-file query heads it.
      contentType: "",
      size: object.Size ?? 0,
      createTimestamp: modified,
      updateTimestamp: modified,
    };
  }

  async function listAll(prefix: string): Promise<_Object[]> {
    const objects: _Object[] = [];
    let token: string | undefined;
    do {
      const res = await client.send(
        new ListObjectsV2Command({
          Bucket: bucket,
          Prefix: prefix,
          ContinuationToken: token,
        }),
      );
      objects.push(...(res.Contents ?? []));
      token = res.NextContinuationToken;
    } while (token);

    return objects;
  }

  const backend: StorageBackend = {
    name: "r2",

    queryMetadata: async () => ({
      id: bucket,
      link: publicUrl ?? `https://${config.accountId}.r2.cloudflarestorage.com`,
      name: bucket,
      location: "auto",
      updateTimestamp: new Date().toISOString(),
    }),

    exists: async (path) => {
      try {
        await head(path);
        return true;
      } catch {
        return false;
      }
    },

    signedUrl: async (path) => {
      if (path.startsWith(delimiter) || path.startsWith("http")) return path;
      if (publicUrl) return `${publicUrl.replace(/\/+$/, "")}/${key(path)}`;

      try {
        return await getSignedUrl(
          client,
          new GetObjectCommand({ Bucket: bucket, Key: key(path) }),
          { expiresIn: ONE_DAY_IN_S },
        );
      } catch {
        return path;
      }
    },

    queryFile: (path) => head(path),

    queryDir: async (path) => {
      const prefix = path ? key(path) : "";
      const dirs: string[] = [];
      const files: StorageObject[] = [];
      let token: string | undefined;
      do {
        const res = await client.send(
          new ListObjectsV2Command({
            Bucket: bucket,
            Prefix: prefix,
            Delimiter: delimiter,
            ContinuationToken: token,
          }),
        );
        dirs.push(...(res.CommonPrefixes ?? []).map((p) => p.Prefix!));
        files.push(
          ...(res.Contents ?? [])
            .filter((o) => o.Key && !o.Key.endsWith(delimiter))
            .map(fromListed),
        );
        token = res.NextContinuationToken;
      } while (token);

      return { dirs, files };
    },

    download: async (path) => {
      const res = await client.send(
        new GetObjectCommand({ Bucket: bucket, Key: key(path) }),
      );
      const bytes = await res.Body!.transformToByteArray();

      return new File([bytes as BlobPart], path, {
        type: res.ContentType || undefined,
      });
    },

    upload: async (path, file) => {
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key(path),
          Body: new Uint8Array(await file.arrayBuffer()),
          ContentType: file.type || undefined,
        }),
      );

      return head(path);
    },

    rename: async (path, newPath) => {
      await client.send(
        new CopyObjectCommand({
          Bucket: bucket,
          // The copy source must be URL-encoded, bucket-prefixed.
          CopySource: encodeURI(`${bucket}/${key(path)}`),
          Key: key(newPath),
        }),
      );
      await client.send(
        new DeleteObjectCommand({ Bucket: bucket, Key: key(path) }),
      );

      return head(newPath);
    },

    delete: async (path) => {
      await client.send(
        new DeleteObjectCommand({ Bucket: bucket, Key: key(path) }),
      );
      return true;
    },

    deleteDir: async (prefix) => {
      const objects = await listAll(key(prefix));

      for (let i = 0; i < objects.length; i += 1000) {
        await client.send(
          new DeleteObjectsCommand({
            Bucket: bucket,
            Delete: {
              Objects: objects.slice(i, i + 1000).map((o) => ({ Key: o.Key })),
            },
          }),
        );
      }
    },
  };

  return backend;
}
