import fs from "node:fs";
import path from "node:path";
import commonjs from "@rollup/plugin-commonjs";
import nodeResolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";

const isWatching = Boolean(process.env.ROLLUP_WATCH);
const sdPlugin = "com.goover.elite.sdPlugin";

/**
 * Copies the native `koffi` package into the `.sdPlugin/node_modules/koffi` directory
 * so the bundled plugin loads its prebuilt Windows FFI binary cleanly inside Stream Deck.
 */
function copyKoffiNativePlugin() {
  return {
    name: "copy-koffi-native",
    writeBundle() {
      const srcDir = path.resolve("node_modules", "koffi");
      const destDir = path.resolve(sdPlugin, "node_modules", "koffi");
      if (!fs.existsSync(srcDir)) {
        return;
      }

      fs.rmSync(destDir, { recursive: true, force: true });
      fs.mkdirSync(destDir, { recursive: true });

      for (const entry of ["index.js", "package.json", "LICENSE.txt"]) {
        const srcFile = path.join(srcDir, entry);
        if (fs.existsSync(srcFile)) {
          fs.copyFileSync(srcFile, path.join(destDir, entry));
        }
      }

      const win64Src = path.join(srcDir, "build", "koffi", "win32_x64");
      const win64Dest = path.join(destDir, "build", "koffi", "win32_x64");
      if (fs.existsSync(win64Src)) {
        fs.mkdirSync(win64Dest, { recursive: true });
        fs.cpSync(win64Src, win64Dest, { recursive: true });
      }

      const pkgJson = {
        type: "module"
      };
      fs.writeFileSync(path.join(sdPlugin, "bin", "package.json"), JSON.stringify(pkgJson, null, 2));
    }
  };
}

/** @type {import("rollup").RollupOptions} */
const config = {
  input: "src/plugin.ts",
  output: {
    file: `${sdPlugin}/bin/plugin.js`,
    format: "esm",
    sourcemap: isWatching,
    sourcemapPathTransform: (relativeSourcePath, sourcemapPath) => {
      return path.resolve(path.dirname(sourcemapPath), relativeSourcePath);
    }
  },
  external: ["koffi"],
  plugins: [
    typescript({
      tsconfig: "./tsconfig.json",
      noEmit: false,
      compilerOptions: {
        module: "ESNext",
        noEmit: false
      }
    }),
    nodeResolve({
      browser: false,
      exportConditions: ["node"],
      preferBuiltins: true
    }),
    commonjs(),
    copyKoffiNativePlugin()
  ]
};

export default config;
