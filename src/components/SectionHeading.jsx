export default function SectionHeading({ title, children, as = "h1" }) {
  const Heading = as;
  return (
    <header className="section-heading">
      <Heading>{title}</Heading>
      {children && <p>{children}</p>}
    </header>
  );
}
