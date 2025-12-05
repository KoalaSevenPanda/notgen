// Improved UnsplashService with Base64 + Fallback + Safe Fetch
// Fully compatible with PresentationService v5.x

const ACCESS_KEY = process.env.EXPO_PUBLIC_UNSPLASH_ACCESS_KEY;

// ------------------------------
// UTILS
// ------------------------------

async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader();
      reader.onerror = () => reject("FileReader error");
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    } catch (e) {
      reject(e);
    }
  });
}

async function responseToBase64(res: Response): Promise<string | null> {
  try {
    if (!res.ok) return null;

    if (typeof (res as any).blob === "function") {
      const blob = await res.blob();
      return await blobToBase64(blob);
    }

    // ArrayBuffer fallback
    const buffer = await res.arrayBuffer();
    let binary = "";
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return "data:image/jpeg;base64," + btoa(binary);
  } catch {
    return null;
  }
}

// ------------------------------
// MAIN SERVICE
// ------------------------------

export const UnsplashService = {
  /**
   * Normal URL döndürür (image URL)
   */
  async searchImage(keyword: string): Promise<string | null> {
    try {
      if (!ACCESS_KEY) {
        console.warn("Unsplash key missing! Returning fallback URL.");
        return "https://picsum.photos/800/600";
      }

      const response = await fetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(keyword)}&per_page=1`,
        {
          headers: { Authorization: `Client-ID ${ACCESS_KEY}` },
        }
      );

      const data = await response.json();

      if (data?.results?.length > 0) {
        return data.results[0].urls.regular;
      }

      // Fallback
      return "https://picsum.photos/800/600";

    } catch (error) {
      console.error("Unsplash URL Fetch Error:", error);
      return "https://picsum.photos/800/600";
    }
  },

  /**
   * PPTX için Base64 döndürür (image data-uri)
   */
  async searchImageBase64(keyword: string): Promise<string | null> {
    try {
      if (!ACCESS_KEY) {
        console.warn("Unsplash key missing (base64). Using fallback.");
        const fallback = await fetch("https://picsum.photos/800/600");
        return await responseToBase64(fallback);
      }

      // JSON → image URL
      const searchRes = await fetch(
        `https://api.unsplash.com/photos/random?query=${encodeURIComponent(keyword)}&orientation=landscape&client_id=${ACCESS_KEY}`
      );

      if (!searchRes.ok) {
        console.warn("Unsplash search failed. Using fallback.");
        const fallback = await fetch("https://picsum.photos/800/600");
        return await responseToBase64(fallback);
      }

      const json = await searchRes.json();
      const url = json?.urls?.regular || json?.urls?.small;

      if (!url) {
        const fallback = await fetch("https://picsum.photos/800/600");
        return await responseToBase64(fallback);
      }

      // resmi indir
      const imgRes = await fetch(url);
      if (!imgRes.ok) {
        const fallback = await fetch("https://picsum.photos/800/600");
        return await responseToBase64(fallback);
      }

      return await responseToBase64(imgRes);

    } catch (error) {
      console.error("Unsplash Base64 Error:", error);
      const fallback = await fetch("https://picsum.photos/800/600");
      return await responseToBase64(fallback);
    }
  }
};
