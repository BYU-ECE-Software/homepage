import { FaPencilAlt } from 'react-icons/fa';

interface EditOnGitHubProps {
  filePath: string;
}

export default function EditOnGitHub({ filePath }: EditOnGitHubProps) {
  const href = `https://github.com/BYU-ECE-Software/ECE-Homepage/edit/main/${filePath}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Edit this page on GitHub"
      title="Edit this page on GitHub"
      className="inline-flex rounded p-2 text-current/80 transition-colors hover:bg-white/15 hover:text-current focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none"
    >
      <FaPencilAlt aria-hidden="true" className="h-4 w-4" />
    </a>
  );
}
