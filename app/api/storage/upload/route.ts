// app/api/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { nanoid } from "nanoid";
import { auth } from "@/auth";
import { storageClient } from "../storage-client";

// Configuration
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
  "text/plain",
  "application/json",
];

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json(
        {
          code: 401,
          errors: ["Unauthorized"],
          message: "Please login to upload files",
          payload: null,
        },
        { status: 401 },
      );
    }

    // Get the form data
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit` },
        { status: 400 },
      );
    }

    // Validate file type
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: `File type ${file.type} not allowed` },
        { status: 400 },
      );
    }

    // Generate unique filename
    const fileExtension = file.name.split(".").pop();
    const uniqueFileName = `${nanoid()}.${fileExtension}`;
    const key = `uploads/${new Date().getFullYear()}/${new Date().getMonth() + 1}/${uniqueFileName}`;

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload to S3
    const uploadCommand = new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME!,
      Key: key,
      Body: buffer,
      ContentType: file.type,
      ContentLength: buffer.length,
      Metadata: {
        originalName: file.name,
        uploadedAt: new Date().toISOString(),
      },
    });

    await storageClient.send(uploadCommand);

    // Generate the file URL
    const fileUrl = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

    return NextResponse.json({
      success: true,
      message: "File uploaded successfully",
      data: {
        fileName: uniqueFileName,
        originalName: file.name,
        fileSize: file.size,
        fileType: file.type,
        fileUrl: fileUrl,
        key: key,
        uploadedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("S3 Upload Error:", error);

    return NextResponse.json(
      {
        error: "Failed to upload file",
        details: process.env.NODE_ENV === "development" ? (error as Error).message : undefined,
      },
      { status: 500 },
    );
  }
}

// Optional: Handle GET requests to return upload information
export async function GET() {
  return NextResponse.json({
    message: "S3 Upload API",
    maxFileSize: `${MAX_FILE_SIZE / (1024 * 1024)}MB`,
    allowedFileTypes: ALLOWED_FILE_TYPES,
    endpoint: "/api/upload",
    method: "POST",
    contentType: "multipart/form-data",
  });
}
