import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const BUCKET = process.env.R2_BUCKET_NAME!;
const PUBLIC_URL = process.env.R2_PUBLIC_URL!; // e.g. https://pub-xxx.r2.dev

/** Generate a presigned PUT URL for client-side direct uploads. */
export async function getUploadUrl(key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });
  const url = await getSignedUrl(r2, command, { expiresIn: 3600 });
  return { url, publicUrl: `${PUBLIC_URL}/${key}` };
}

/** Delete an object by key. */
export async function deleteObject(key: string) {
  await r2.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}

/** Fetch an object from R2 and return its body + content type. */
export async function getObject(key: string) {
  const output = await r2.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
  return {
    body: output.Body,
    contentType: output.ContentType ?? "application/octet-stream",
  };
}

/** Extract the R2 key from a stored public URL. */
export function keyFromPublicUrl(url: string): string | null {
  const base = PUBLIC_URL.replace(/\/$/, "");
  if (!url.startsWith(base + "/")) return null;
  return url.slice(base.length + 1);
}
