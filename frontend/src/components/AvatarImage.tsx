import { useState } from "react";
import Image, { ImageProps } from "next/image";

interface AvatarImageProps extends Omit<ImageProps, "src"> {
  src: string;
  fallbackSrc?: string;
  width?: number;
  height?: number;
  className?: string;
  alt?: string;
}

const AvatarImage = ({
  src,
  fallbackSrc = "/assets/img/placeholder.jpg",
  width=50,
  height=50,
  className = "",
  alt = "Avatar",
  ...props
}: AvatarImageProps) => {
  const [imgSrc, setImgSrc] = useState<string>(src);

  return (
    <img
      {...props}
      src={imgSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      onError={() => setImgSrc(fallbackSrc)}
    />
    // <Image
    //   {...props}
    //   src={imgSrc}
    //   alt={alt}
    //   width={width}
    //   height={height}
    //   className={className}
    //   onError={() => setImgSrc(fallbackSrc)}
    // />
  );
};

export default AvatarImage;
