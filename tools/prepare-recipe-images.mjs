import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const source = 'content/recipes';
const destination = 'public/content/recipes';
const manifest = {};

await rm(destination, { recursive: true, force: true });
for (const recipe of await readdir(source, { withFileTypes: true })) {
  if (!recipe.isDirectory() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(recipe.name)) continue;
  const recipeDirectory = path.join(source, recipe.name);
  const entries = await readdir(recipeDirectory, { withFileTypes: true });
  if (!entries.some(entry => entry.name === 'images' && entry.isDirectory())) continue;

  const imageDirectory = path.join(recipeDirectory, 'images');
  const outputDirectory = path.join(destination, recipe.name, 'images');
  for (const image of await readdir(imageDirectory, { withFileTypes: true })) {
    if (!image.isFile() || !/^[a-zA-Z0-9][a-zA-Z0-9._-]*\.(?:jpe?g|png|gif|webp|avif)$/i.test(image.name)) continue;

    const bytes = await readFile(path.join(imageDirectory, image.name));
    const { width, height, orientation } = await sharp(bytes).metadata();
    const rotated = (orientation ?? 1) >= 5;
    manifest[`${recipe.name}/${image.name}`] = {
      version: createHash('sha256').update(bytes).digest('hex').slice(0, 12),
      width: rotated ? height : width,
      height: rotated ? width : height,
    };
    await mkdir(outputDirectory, { recursive: true });
    await writeFile(path.join(outputDirectory, image.name), bytes);
  }
}
await writeFile('content/recipe-image-manifest.generated.json', JSON.stringify(manifest) + '\n');
