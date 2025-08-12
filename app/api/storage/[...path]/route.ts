import { NextRequest, NextResponse } from "next/server";
import { GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { storageClient } from "../storage-client";

type RouteParams = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    // Reconstruct the full path from the dynamic segments
    const filePath = (await params).path.join("/");

    if (!filePath) {
      return NextResponse.json({ error: "File path is required" }, { status: 400 });
    }

    // Optional: Add authentication/authorization here
    // const session = await getSession(request);
    // if (!session) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    // Optional: Validate file access permissions
    // if (!await canUserAccessFile(session.userId, filePath)) {
    //   return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    // }

    // First, check if the file exists and get metadata
    const headCommand = new HeadObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME!,
      Key: filePath,
    });

    let metadata;
    try {
      metadata = await storageClient.send(headCommand);
    } catch (error) {
      if ((error as Error).name === "NotFound") {
        return NextResponse.json({ error: "File not found" }, { status: 404 });
      }
      throw error;
    }

    // Get the file from S3
    const getCommand = new GetObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME!,
      Key: filePath,
    });

    const s3Response = await storageClient.send(getCommand);

    if (!s3Response.Body) {
      return NextResponse.json({ error: "File content not available" }, { status: 500 });
    }

    // Convert the stream to a buffer
    const chunks: Uint8Array[] = [];
    const reader = s3Response.Body.transformToWebStream().getReader();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }

    // Combine all chunks into a single buffer
    const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
    const buffer = new Uint8Array(totalLength);
    let offset = 0;

    for (const chunk of chunks) {
      buffer.set(chunk, offset);
      offset += chunk.length;
    }

    // Set appropriate headers
    const headers = new Headers();
    headers.set("Content-Type", metadata.ContentType || "application/octet-stream");
    headers.set(
      "Content-Length",
      metadata.ContentLength?.toString() || buffer.length.toString(),
    );
    headers.set("Cache-Control", "public, max-age=31536000, immutable"); // Cache for 1 year
    headers.set("ETag", metadata.ETag || "");

    // Optional: Set Content-Disposition for downloads
    // headers.set('Content-Disposition', `attachment; filename="${getFilenameFromPath(filePath)}"`);

    // Handle conditional requests (If-None-Match for ETags)
    const ifNoneMatch = request.headers.get("If-None-Match");
    if (ifNoneMatch && metadata.ETag && ifNoneMatch === metadata.ETag) {
      return new NextResponse(null, { status: 304, headers });
    }

    return new NextResponse(buffer, { headers });
  } catch (error) {
    console.error("File fetch error:", error);

    return NextResponse.json(
      {
        error: "Failed to fetch file",
        details: process.env.NODE_ENV === "development" ? (error as Error).message : undefined,
      },
      { status: 500 },
    );
  }
}

// Utility function to extract filename from path
// function getFilenameFromPath(path: string): string {
//   return path.split("/").pop() || "download";
// }

// for metadata requests
export async function HEAD(_: NextRequest, { params }: RouteParams) {
  try {
    const filePath = (await params).path.join("/");

    const headCommand = new HeadObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME!,
      Key: filePath,
    });

    const metadata = await storageClient.send(headCommand);

    const headers = new Headers();
    headers.set("Content-Type", metadata.ContentType || "application/octet-stream");
    headers.set("Content-Length", metadata.ContentLength?.toString() || "0");
    headers.set("ETag", metadata.ETag || "");

    return new NextResponse(null, { headers });
  } catch (error) {
    if ((error as Error).name === "NotFound") {
      return new NextResponse(null, { status: 404 });
    }
    return new NextResponse(null, { status: 500 });
  }
}
