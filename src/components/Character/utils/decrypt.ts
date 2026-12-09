async function generateAESKey(password: string): Promise<CryptoKey> {
  const passwordBuffer = new TextEncoder().encode(password);
  const hashedPassword = await crypto.subtle.digest("SHA-256", passwordBuffer);
  return crypto.subtle.importKey(
    "raw",
    hashedPassword.slice(0, 32),
    { name: "AES-CBC" },
    false,
    ["encrypt", "decrypt"]
  );
}

export const decryptFile = async (
  url: string,
  password: string
): Promise<ArrayBuffer> => {
  const response = await fetch(url);
  const encryptedData = await response.arrayBuffer();
  const iv = new Uint8Array(encryptedData.slice(0, 16));
  const data = encryptedData.slice(16);
  const key = await generateAESKey(password);
  const gzipped = await crypto.subtle.decrypt({ name: "AES-CBC", iv }, key, data);
  // The model is gzipped before it is encrypted (encrypted bytes cannot be
  // compressed by the server), so unzip it here with the browser's built-in stream.
  const unzipped = new Blob([gzipped])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  return new Response(unzipped).arrayBuffer();
};
