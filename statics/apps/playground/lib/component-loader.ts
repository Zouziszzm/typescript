import type React from "react";
import { registryLoaders } from "./registry.generated";

/**
 * Loads a server component directly without dynamic client wrapper,
 * preserving its execution as a React Server Component.
 */
export async function getServerComponent(
  slug: string
): Promise<React.ComponentType<any> | null> {
  const loader = registryLoaders[slug];
  if (!loader) return null;
  const mod = await loader();
  return mod.default;
}

