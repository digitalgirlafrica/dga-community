import { Link } from "react-router-dom";

export default function Placeholder({ title, note }: { title: string; note: string }) {
  return (
    <section className="container-dga py-24">
      <p className="eyebrow">Coming soon</p>
      <h1 className="mt-4 text-5xl">{title}</h1>
      <p className="mt-4 max-w-xl text-charcoal/75">{note}</p>
      <Link to="/" className="btn-ghost mt-8">Back home</Link>
    </section>
  );
}
