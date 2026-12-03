const rules = [
  "Respect everyone's time.", "Honour agreed commitments.", "Communicate honestly about availability and expertise.",
  "Do not misrepresent professional qualifications. Regulated advice (legal, financial) may only be offered by appropriately qualified members.",
  "Do not exploit other members.", "Respect privacy and confidentiality.",
  "Do not use the platform for harassment or discrimination.", "Resolve disagreements through the platform's dispute process.",
];
export default function Guidelines() {
  return (
    <div className="container-dga max-w-2xl py-8">
      <p className="eyebrow text-charcoal/60">Community guidelines</p>
      <h1 className="mt-2 text-4xl">How we look after each other.</h1>
      <ol className="mt-6 grid gap-3">{rules.map((r, i) => <li key={r} className="flex gap-4 rounded-2xl bg-paper p-4 ring-1 ring-grey"><b className="font-mono text-sm">0{i + 1}</b><span>{r}</span></li>)}</ol>
      <h2 className="mt-10 text-2xl">About credits</h2>
      <p className="mt-2 text-sm text-charcoal/75">30 minutes of contributed time = 1 credit, whatever your profession. Credits are non-monetary: they can't be bought, sold or turned into cash. You can decline any request without penalty, and no one can be asked to work beyond the agreed time.</p>
    </div>
  );
}
