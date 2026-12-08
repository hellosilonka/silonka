import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });
const apply = process.argv.includes('--apply');
const mappingFile = new URL('../data/product-image-urls.json', import.meta.url);
const catalog = JSON.parse(await fs.readFile(new URL('../data/product-import.json', import.meta.url), 'utf8'));
const sources = JSON.parse(await fs.readFile(new URL('../data/product-images.json', import.meta.url), 'utf8'));
let stage = 'validating local images';

// Compare all non-image fields after publishing, including option IDs and prices.
function withoutImages(product) {
  const { image, images, variations, ...rest } = product;
  return { ...rest, variations: (variations || []).map(({ image, ...option }) => option) };
}

function validCdnUrl(value) {
  const url = new URL(value);
  return url.protocol === 'https:' && url.hostname === 'res.cloudinary.com'
    && url.pathname.startsWith(`/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`)
    && !url.username && !url.password;
}

async function verifyImage(url) {
  if (!validCdnUrl(url)) throw new Error('Unexpected image host.');
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')
      || bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Published URL did not return a WebP image.');
  }
}

try {
  const prepared = [];
  for (const source of sources) {
    if (!/^\/products\/[a-z0-9-]+\.webp$/.test(source.image)) throw new Error('Unexpected local image path.');
    const file = fileURLToPath(new URL(`../../app/public${source.image}`, import.meta.url));
    const bytes = await fs.readFile(file);
    prepared.push({ image: source.image, file, sha256: createHash('sha256').update(bytes).digest('hex') });
  }
  const known = new Set(prepared.map(item => item.image));
  for (const product of catalog.products) {
    for (const image of [product.image, ...product.images, ...product.variations.map(option => option.image)].filter(Boolean)) {
      if (!known.has(image)) throw new Error(`Missing image source: ${image}`);
    }
  }
  console.log(JSON.stringify({ mode: apply ? 'publish' : 'validate only', images: prepared.length, products: catalog.products.length }));
  if (apply) {
    for (const key of ['MONGO_URI', 'CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']) {
      if (!process.env[key]?.trim()) throw new Error(`Missing ${key}.`);
    }
    stage = 'connecting to the catalogue database';
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000, autoIndex: false, autoCreate: false });
    const collection = mongoose.connection.collection('products');
    const ids = catalog.products.map(product => product.id);
    const before = await collection.find({ id: { $in: ids } }).toArray();
    if (before.length !== ids.length) throw new Error('Import the complete catalogue before publishing images.');
    const backupFolder = new URL('../../.tools/', import.meta.url);
    await fs.mkdir(backupFolder, { recursive: true });
    await fs.writeFile(new URL(`product-images-before-${Date.now()}.json`, backupFolder), JSON.stringify(before, null, 2) + '\n');
    let mapping = {};
    try { mapping = JSON.parse(await fs.readFile(mappingFile, 'utf8')); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
    for (const source of prepared) {
      stage = `publishing ${source.image}`;
      let entry = mapping[source.image];
      if (!entry || entry.sha256 !== source.sha256 || !validCdnUrl(entry.url)) {
        const name = source.image.split('/').pop().replace(/\.webp$/, '');
        // Content-based IDs and overwrite:false make retries safe for existing assets.
        const uploaded = await cloudinary.uploader.upload(source.file, {
          public_id: `silonka/catalogue/${name}-${source.sha256.slice(0, 16)}`,
          resource_type: 'image', type: 'upload', overwrite: false,
          timeout: 60000,
        });
        entry = { sha256: source.sha256, url: uploaded.secure_url };
      }
      await verifyImage(entry.url);
      mapping[source.image] = entry;
      await fs.writeFile(mappingFile, JSON.stringify(mapping, null, 2) + '\n');
      console.log(`Verified ${source.image}`);
    }
    stage = 'updating catalogue image links';
    let changed = 0;
    for (const product of before) {
      const patch = {};
      const resolve = image => mapping[image]?.url || image;
      if (resolve(product.image) !== product.image) patch.image = resolve(product.image);
      const gallery = (product.images || []).map(resolve);
      if (!isDeepStrictEqual(gallery, product.images || [])) patch.images = gallery;
      for (const [index, option] of (product.variations || []).entries()) {
        if (resolve(option.image) !== option.image) patch[`variations.${index}.image`] = resolve(option.image);
      }
      if (!Object.keys(patch).length) continue;
      // Abort on concurrent edits; update only image fields, never whole products/options.
      const result = await collection.updateOne({ _id: product._id, image: product.image, images: product.images, variations: product.variations }, { $set: patch });
      if (result.matchedCount !== 1) throw new Error(`Product changed during publishing: ${product.id}. Rerun after reviewing it.`);
      changed++;
    }
    stage = 'verifying catalogue records';
    const after = await collection.find({ id: { $in: ids } }).toArray();
    for (const original of before) {
      const current = after.find(product => product.id === original.id);
      if (!current || !isDeepStrictEqual(withoutImages(original), withoutImages(current))) throw new Error(`Non-image product data changed: ${original.id}. Review the backup.`);
      for (const image of [current.image, ...(current.images || []), ...(current.variations || []).map(option => option.image)].filter(Boolean)) {
        if (known.has(image)) throw new Error(`Unpublished image remains: ${image}`);
      }
    }
    console.log(JSON.stringify({ publishedImages: prepared.length, updatedProducts: changed, verifiedProducts: after.length, nonImageFieldsUnchanged: true }));
  }
} catch {
  // SDK/database errors may contain credentials or signed URLs; keep logs safe.
  console.error(`Product image publishing failed while ${stage}. Check configuration/connectivity and rerun; existing CDN files are retained.`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
