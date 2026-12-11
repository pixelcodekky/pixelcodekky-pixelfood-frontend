import { useState, type ImgHTMLAttributes } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

/** Placeholder-image services the backend seed data points at; never show these to users. */
const PLACEHOLDER_HOSTS = /placehold|dummyimage/i;

const isUsableImageUrl = (src: string | undefined): src is string =>
    !!src && !PLACEHOLDER_HOSTS.test(src);

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> & {
    src: string | undefined;
    alt: string;
};

/**
 * An image that falls back to a neutral branded tile (muted background + utensils icon) when the
 * URL is missing, a placeholder service, or fails to load. Size it with `className`.
 */
export const ImageWithFallback = ({ src, alt, className, ...rest }: Props) => {
    const [failedSrc, setFailedSrc] = useState<string>();

    if (!isUsableImageUrl(src) || failedSrc === src) {
        return (
            <div
                role="img"
                aria-label={alt}
                className={cn(
                    'flex items-center justify-center bg-muted text-muted-foreground',
                    className,
                )}
            >
                <UtensilsCrossed className="size-8 opacity-60" aria-hidden />
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            className={className}
            onError={() => setFailedSrc(src)}
            {...rest}
        />
    );
};
