interface SectionLoaderProps {
  message?: string;
  className?: string;
}

const SectionLoader = ({ message = 'Loading...', className = 'py-16' }: SectionLoaderProps) => {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
      <p className="text-gray-600">{message}</p>
    </div>
  );
};

export default SectionLoader;
