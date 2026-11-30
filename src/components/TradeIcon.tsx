const paths: Record<string, React.ReactNode> = {
  bolt: <path d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.5L13.5 2Z" fill="currentColor" />,
  droplet: <path d="M12 2.5S5.5 9.6 5.5 14a6.5 6.5 0 0 0 13 0C18.5 9.6 12 2.5 12 2.5Z" fill="currentColor" />,
  snowflake: (
    <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none">
      <path d="M12 2v20M4 7l16 10M20 7 4 17M9 4l3 2 3-2M9 20l3-2 3 2" />
    </g>
  ),
  hammer: (
    <g fill="currentColor">
      <path d="M14.5 3 21 9.5l-2 2-2-2-1.5 1.5L8 18.5a2.1 2.1 0 0 1-3-3L12.5 8 11 6.5 14.5 3Z" />
    </g>
  ),
  wrench: <path d="M21 7.5a5.5 5.5 0 0 1-7.4 5.2L6 20.3a2.1 2.1 0 0 1-3-3l7.6-7.6A5.5 5.5 0 0 1 17.6 2.6L14.5 5.7l.9 2.9 2.9.9 3.1-3.1c.4.4.6.7.6 1.1Z" fill="currentColor" />,
};

export function TradeIcon({ name, className = "h-6 w-6" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      {paths[name] ?? paths.wrench}
    </svg>
  );
}
