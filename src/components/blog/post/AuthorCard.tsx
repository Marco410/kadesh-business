import { Author } from '../types';
import Avatar from './AuthorAvatar';
import { formatLongDateMx } from 'kadesh/utils/format-date';

interface AuthorCardProps {
  author?: Author | null;
}

export default function AuthorCard({ author }: AuthorCardProps) {
  if (!author) {
    return null;
  }

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <Avatar author={author} size={48} verify={author.verified} />
      <div className="min-w-0 flex-1">
        <p className="font-k-display font-semibold tracking-[-0.01em] text-k-ink">
          {author.name} {author.lastName}
        </p>
        <p className="mt-0.5 text-[0.88rem] text-k-ink-muted">
          @{author.username} | Se unió el: {formatLongDateMx(author.createdAt)}
        </p>
      </div>
    </div>
  );
}

