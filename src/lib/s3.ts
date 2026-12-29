import crypto from "node:crypto";

interface S3Config {
  endpoint: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
}

export function getMissingS3Env(): string[] {
  const missing: string[] = [];
  if (!process.env.AWS_ENDPOINT_URL_S3?.trim()) missing.push("AWS_ENDPOINT_URL_S3");
  if (!process.env.AWS_ACCESS_KEY_ID?.trim()) missing.push("AWS_ACCESS_KEY_ID");
  if (!process.env.AWS_SECRET_ACCESS_KEY?.trim()) missing.push("AWS_SECRET_ACCESS_KEY");
  if (!process.env.AWS_S3_BUCKET?.trim()) missing.push("AWS_S3_BUCKET");
  return missing;
}

export function hasS3Config(): boolean {
  return getMissingS3Env().length === 0;
}

export function getS3Config(): S3Config {
  const missing = getMissingS3Env();
  if (missing.length > 0) {
    throw new Error(
      `Konfigurasi object storage belum lengkap (${missing.join(", ")} belum diset di Environment Variables).`
    );
  }

  return {
    endpoint: process.env.AWS_ENDPOINT_URL_S3!.trim().replace(/\/+$/, ""),
    region: process.env.AWS_REGION?.trim() || "us-east-2",
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!.trim(),
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!.trim(),
    bucket: process.env.AWS_S3_BUCKET!.trim(),
  };
}

function sha256Hex(data: Uint8Array | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function hmac(key: crypto.BinaryLike, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data).digest();
}

function getSignatureKey(secretKey: string, dateStamp: string, region: string, service: string): Buffer {
  const kDate = hmac(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  return hmac(kService, "aws4_request");
}

function getAmzDate(now = new Date()): { amzDate: string; dateStamp: string } {
  const iso = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  return { amzDate: iso, dateStamp: iso.slice(0, 8) };
}

async function signedS3Fetch(params: {
  method: "GET" | "PUT" | "DELETE";
  key: string;
  body?: Uint8Array;
  contentType?: string;
}): Promise<Response> {
  const cfg = getS3Config();
  const targetUrl = new URL(
    `${cfg.endpoint}/${encodeURIComponent(cfg.bucket)}/${encodeURIComponent(params.key)}`
  );
  const { amzDate, dateStamp } = getAmzDate();
  const payloadHash = sha256Hex(params.body ?? "");

  const headerMap: Record<string, string> = {
    host: targetUrl.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (params.contentType) {
    headerMap["content-type"] = params.contentType;
  }

  const sortedNames = Object.keys(headerMap).sort();
  const canonicalHeaders = sortedNames.map((name) => `${name}:${headerMap[name]}\n`).join("");
  const signedHeaders = sortedNames.join(";");

  const canonicalRequest = [
    params.method,
    targetUrl.pathname,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${cfg.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const signingKey = getSignatureKey(cfg.secretAccessKey, dateStamp, cfg.region, "s3");
  const signature = crypto.createHmac("sha256", signingKey).update(stringToSign).digest("hex");

  const headers: Record<string, string> = {
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
    Authorization: `AWS4-HMAC-SHA256 Credential=${cfg.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
  if (params.contentType) {
    headers["Content-Type"] = params.contentType;
  }

  return fetch(targetUrl.toString(), {
    method: params.method,
    headers,
    body: params.body ? Buffer.from(params.body) : undefined,
    cache: "no-store",
  });
}

const memoryStore = new Map<string, { body: Uint8Array; contentType: string }>();

export async function uploadS3Object(key: string, body: Uint8Array, contentType: string): Promise<void> {
  if (!hasS3Config()) {
    if (process.env.NODE_ENV === "production") {
      getS3Config(); // lempar error jelas bila env S3 belum lengkap di production
    }
    memoryStore.set(key, { body: new Uint8Array(body), contentType });
    return;
  }
  const res = await signedS3Fetch({ method: "PUT", key, body, contentType });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Gagal mengunggah ke storage (${res.status}): ${detail.slice(0, 200)}`);
  }
}

export async function deleteS3Object(key: string): Promise<void> {
  if (!hasS3Config()) {
    if (process.env.NODE_ENV === "production") {
      getS3Config();
    }
    memoryStore.delete(key);
    return;
  }
  const res = await signedS3Fetch({ method: "DELETE", key });
  if (!res.ok && res.status !== 404) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Gagal menghapus file lama dari storage (${res.status}): ${detail.slice(0, 200)}`);
  }
}

export async function getS3Object(key: string): Promise<Response> {
  if (!hasS3Config()) {
    if (process.env.NODE_ENV === "production") {
      getS3Config();
    }
    const entry = memoryStore.get(key);
    if (!entry) {
      return new Response("Not Found", { status: 404 });
    }
    return new Response(Buffer.from(entry.body), {
      status: 200,
      headers: {
        "Content-Type": entry.contentType,
        "Content-Length": String(entry.body.byteLength),
      },
    });
  }
  return signedS3Fetch({ method: "GET", key });
}
