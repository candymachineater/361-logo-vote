import { put, del } from "@vercel/blob";

export async function uploadLogoImage(
  filename: string,
  file: Buffer
): Promise<string> {
  const blob = await put(`logos/${filename}`, file, {
    access: "public",
  });
  return blob.url;
}

export async function deleteLogoImage(url: string): Promise<void> {
  await del(url);
}
