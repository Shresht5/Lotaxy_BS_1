import { documentDir, join } from "@tauri-apps/api/path";
import { mkdir } from "@tauri-apps/plugin-fs";

export async function getLotaxyDir(): Promise<string> {
  const docsPath = await documentDir();
  const lotaxyPath = await join(docsPath, "Lotaxy");
  await mkdir(lotaxyPath, { recursive: true });
  return lotaxyPath;
}
