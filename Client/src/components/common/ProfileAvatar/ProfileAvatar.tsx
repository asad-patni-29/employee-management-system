import { FiUser } from 'react-icons/fi';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface ProfileAvatarProps {
  src?: string | null;
  name?: string;
  alt?: string;
  size?: AvatarSize;
  className?: string;
}

const sizeClasses: Record<AvatarSize, string> = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-14 w-14',
  '2xl': 'h-32 w-32',
};

const textClasses: Record<AvatarSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
  xl: 'text-lg',
  '2xl': 'text-2xl',
};

const iconClasses: Record<AvatarSize, string> = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
  xl: 'w-6 h-6',
  '2xl': 'w-16 h-16',
};

const getInitials = (value?: string) => {
  if (!value) return '';

  const parts = value.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const ProfileAvatar = ({ src, name, alt, size = 'md', className = '' }: ProfileAvatarProps) => {
  const initials = getInitials(name || alt);
  const safeAlt = alt || name || 'Profile image';

  return (
    <div
      className={`flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center ${sizeClasses[size]} ${className}`.trim()}
    >
      {src ? (
        <img src={src} alt={safeAlt} className="h-full w-full object-cover" />
      ) : initials ? (
        <span className={`font-semibold text-white ${textClasses[size]}`}>{initials}</span>
      ) : (
        <FiUser className={`text-white ${iconClasses[size]}`} />
      )}
    </div>
  );
};

export default ProfileAvatar;