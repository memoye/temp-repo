import { customFetch } from "@/lib/api";
import { StorageFile } from "@/types/storage";

/**
 * Amazon S3 External Storage
 */
class StorageService {
  async upload(data: FormData) {
    const response = await customFetch<StorageFile>(`/api/storage/upload`, {
      method: "POST",
      body: data,
    });
    return response;
  }
}

export const Storage = new StorageService();
