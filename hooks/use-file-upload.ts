import { customFetch } from "@/lib/api";
import { useMutation } from "@tanstack/react-query";

export async function uploadFile(data: FormData) {
  const response = await customFetch<any>(`/api/files`, {
    method: "POST",
    body: data,
  });
  return response;
}

export function useFileUpload({ onSuccess, onError }: any) {
  return useMutation({
    mutationFn: uploadFile,
    onSuccess,
    onError,
  });
}
