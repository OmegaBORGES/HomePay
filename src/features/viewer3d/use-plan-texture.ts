import { useEffect, useState } from "react";
import { SRGBColorSpace, TextureLoader, type Texture } from "three";

type LoadedTexture = { url: string; texture: Texture };

export function usePlanTexture(url: string | undefined, isEnabled: boolean): Texture | null {
  const [loaded, setLoaded] = useState<LoadedTexture | null>(null);

  useEffect(() => {
    if (!url || !isEnabled) {
      return;
    }
    let texture: Texture | null = null;
    let isCurrent = true;
    const loader = new TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(url, (result) => {
      result.colorSpace = SRGBColorSpace;
      texture = result;
      if (isCurrent) setLoaded({ url, texture: result });
      else result.dispose();
    });
    return () => {
      isCurrent = false;
      texture?.dispose();
    };
  }, [url, isEnabled]);

  if (!isEnabled || !loaded || loaded.url !== url) {
    return null;
  }
  return loaded.texture;
}
