// Lucide icons through Iconify, which the layout loads. The span is decorative: text beside it carries the meaning.
export default function Icon({ name, className = "" }: { name: string; className?: string }) {
  return <span className={`iconify ${className}`} data-icon={`lucide:${name}`} aria-hidden="true" />;
}
