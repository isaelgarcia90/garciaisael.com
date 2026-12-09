// Usage (from public/models, with character.glb next to this file):
//   node encrypt.cjs
// Gzips the model first, then encrypts it. Encrypted bytes cannot be compressed
// by the server, so compressing before encrypting saves ~27% of the download.
// src/components/Character/utils/decrypt.ts reverses both steps.
// After replacing character.enc, bump ASSET_VERSION in src/assetVersion.ts.
const crypto = require("crypto");
const fs = require("fs");
const zlib = require("zlib");

const encryptFile = (inputFile, outputFile, password) => {
  const key = crypto.createHash("sha256").update(password).digest();
  const iv = crypto.randomBytes(16);
  const gzipped = zlib.gzipSync(fs.readFileSync(inputFile), { level: 9 });
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  fs.writeFileSync(
    outputFile,
    Buffer.concat([iv, cipher.update(gzipped), cipher.final()])
  );
};

encryptFile("character.glb", "character.enc", "MyCharacter12");
