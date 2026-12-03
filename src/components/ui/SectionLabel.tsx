type SectionLabelProps = {
  index: string;
  title: string;
  className?: string;
};

/** "(01) ......... SECTION NAME" with a hairline underneath. */
export default function SectionLabel({ index, title, className = "" }: SectionLabelProps) {
  return (
    <div className={`label-row ${className}`}>
      <span>({index})</span>
      <span>{title}</span>
    </div>
  );
}
