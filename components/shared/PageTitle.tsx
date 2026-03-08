interface PageTitleProps {
  title: string;
  subtitle?: string;
}

export default function PageTitle({ title, subtitle }: PageTitleProps) {
  return (
    <div className="mb-6">
      <h1 className="text-[length:var(--text-h1)] font-bold text-brand-forest">
        {title}
      </h1>
      {subtitle && (
        <p className="text-[length:var(--text-body)] text-brand-moss mt-1">
          {subtitle}
        </p>
      )}
    </div>
  );
}
