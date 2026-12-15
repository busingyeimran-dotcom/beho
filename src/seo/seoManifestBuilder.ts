import fs from 'fs';
import path from 'path';
import vm from 'vm';
import type { SeoManifest } from './catalogSeoExtractor';

const ASSET_EXT_REGEX = /\.(?:jpg|jpeg|png|webp|gif|svg|avif|mp4|webm|glb|gltf|woff2?|ttf|otf|css)$/i;

/**
 * Safely compiles and executes src/seo/catalogSeoExtractor.ts in-memory using esbuild,
 * stubbing Vite binary asset imports so Node/Bun can build dist/seo-manifest.json
 * without fragile direct image imports.
 */
export async function generateSeoManifestFromSource(rootDir: string): Promise<SeoManifest> {
  const esbuild = await import('esbuild');
  const entryPoint = path.resolve(rootDir, 'src/seo/catalogSeoExtractor.ts');

  const result = await esbuild.build({
    entryPoints: [entryPoint],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    target: 'node20',
    logLevel: 'silent',
    plugins: [
      {
        name: 'stub-static-assets-for-seo-manifest',
        setup(build) {
          build.onResolve({ filter: ASSET_EXT_REGEX }, (args) => {
            const absPath = path.resolve(args.resolveDir, args.path);
            const relFromRoot = path.relative(rootDir, absPath).replace(/\\/g, '/');
            const publicUrl =
              relFromRoot.startsWith('src/assets/') && fs.existsSync(absPath)
                ? `/${relFromRoot}`
                : '';
            return {
              path: publicUrl || args.path,
              namespace: 'seo-asset-stub',
              pluginData: { publicUrl },
            };
          });
          build.onLoad({ filter: /.*/, namespace: 'seo-asset-stub' }, (args) => {
            const publicUrl =
              typeof args.pluginData?.publicUrl === 'string' ? args.pluginData.publicUrl : '';
            return {
              contents: `module.exports = ${JSON.stringify(publicUrl)};`,
              loader: 'js',
            };
          });
          // Exclude react runtime hooks referenced by userListingsStore when evaluating static catalogs
          build.onResolve({ filter: /^react$/ }, () => ({
            path: 'react',
            namespace: 'seo-react-stub',
          }));
          build.onLoad({ filter: /.*/, namespace: 'seo-react-stub' }, () => ({
            contents:
              'module.exports = { useEffect: function(){}, useState: function(v){ return [v, function(){}]; } };',
            loader: 'js',
          }));
        },
      },
    ],
  });

  const code = result.outputFiles?.[0]?.text;
  if (!code) {
    throw new Error('esbuild produced no output while generating SEO manifest');
  }

  const sandboxModule: { exports: { buildPublicSeoManifest?: () => SeoManifest } } = {
    exports: {},
  };
  const fn = vm.runInNewContext(
    `(function(exports, require, module) {\n${code}\n})`,
    {
      console,
      URL,
      URLSearchParams,
      Date,
      Intl,
      Math,
      JSON,
      Map,
      Set,
      Object,
      Array,
      String,
      Number,
      Boolean,
      RegExp,
      Error,
      encodeURIComponent,
      decodeURIComponent,
    }
  );
  fn(sandboxModule.exports, () => ({}), sandboxModule);

  if (typeof sandboxModule.exports.buildPublicSeoManifest !== 'function') {
    throw new Error('buildPublicSeoManifest export not found in compiled extractor');
  }

  return sandboxModule.exports.buildPublicSeoManifest();
}

export async function writeSeoManifestFile(rootDir: string, outPath: string): Promise<SeoManifest> {
  const manifest = await generateSeoManifestFromSource(rootDir);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2), 'utf8');
  return manifest;
}
