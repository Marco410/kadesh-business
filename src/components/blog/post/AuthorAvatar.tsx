import Image from 'next/image';
import { Author } from '../types';

interface AvatarProps {
  author?: Author | null;
  size?: number;
  verify?: boolean;
}

export default function Avatar({ author, size = 48, verify = false }: AvatarProps) {
  return (
    <div className="relative">
      <div 
        className="relative flex items-center justify-center overflow-hidden rounded-full bg-k-ink font-k-display font-bold text-k-on-ink"
        style={{ width: size, height: size }}
      >
        {author?.profileImage?.url ? (
          <Image
            src={author.profileImage.url}
            alt={author.name}
            fill
            sizes={`${size}px`}
            className="object-cover"
          />
        ) : (
          <span>{author?.name?.charAt(0) || 'A'}</span>
        )}
      </div>
      {verify && (
        <div className="absolute top-0 right-0 bg-white rounded-full flex items-center justify-center overflow-hidden">
          <Image
            src="/icons/firmar.png"
            alt="Verificado"
            width={15}
            height={15}
            className="object-contain"
          />
        </div>
      )}
      </div>
  );
}

