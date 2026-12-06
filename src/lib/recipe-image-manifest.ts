import { readFileSync } from 'node:fs';
import path from 'node:path';

interface RecipeImageMetadata {
  version: string;
  width: number;
  height: number;
}

let manifest: Record<string, RecipeImageMetadata> | undefined;

export function getBuiltRecipeImage(slug: string, image: string): RecipeImageMetadata | undefined {
  manifest ??= JSON.parse(readFileSync(path.join(process.cwd(), 'content/recipe-image-manifest.generated.json'), 'utf8'));
  return manifest?.[`${slug}/${image}`];
}
