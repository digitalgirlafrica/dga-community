import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const doItems = [
  { t: "Access resources.", d: "Find practical tools to help you work smarter, build your ideas and navigate your professional and personal ambitions. Explore templates, workflows, dashboards and other resources available through the platform.", cta: "Explore resources", to: "/resources" },
  { t: "Exchange skills.", d: "Put your experience to work. Offer your skills, share your knowledge and connect with women who can benefit from what you know.", cta: "Share your skills", to: "/share" },
  { t: "Contribute and earn credits.", d: "Take part in community tasks and opportunities to contribute. Give your time, earn credits and increase your access to the platform.", cta: "Find opportunities", to: "/community" },
  { t: "Find your people.", d: "Connect with a network of women who believe in collaboration over competition and understand the value of helping each other get things done.", cta: "Meet the community", to: "/community" },
];
const steps = [
  ["01", "Join", "Create your free account and start exploring the platform."],
  ["02", "Contribute", "Share your skills, knowledge and time through community opportunities. Earn credits as you contribute."],
  ["03", "Access", "Use your credits to access resources and services offered through the network."],
  ["04", "Exchange", "Keep sharing, learning and collaborating. The more you participate, the more value you can access and contribute."],
];

export default function Landing() {
  return (
    <div>
      <section className="container-dga pb-16 pt-10 sm:pb-24 sm:pt-20">
        <p className="eyebrow text-charcoal/60">Digital Girl Africa</p>
        <h1 className="mt-4 max-w-4xl text-5xl leading-[1.02] sm:text-7xl">
          We are building a <em className="bg-chartreuse px-2 not-italic">new type</em> of economy.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-charcoal/80 sm:text-xl">
          An economy where your time, skills and knowledge have value — and where women have more ways to access the resources, opportunities and support they need to move forward.
        </p>
        <Link to="/join" className="btn-primary mt-8">Join Digital Girl Africa <ArrowUpRight size={16} /></Link>
        <p className="eyebrow mt-6 text-charcoal/60">An economy built on what we have to offer each other.</p>
      </section>

      <section className="bg-sage/50">
        <div className="container-dga grid gap-10 py-16 sm:py-24 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-charcoal/60">You don't have to do it all yourself.</p>
            <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">We're helping you turn your time into currency that works for you.</h2>
          </div>
          <div className="space-y-5 text-lg text-charcoal/85">
            <p>Digital Girl Africa is a platform that makes it easier for women to exchange skills, access useful resources and create opportunities together.</p>
            <p>Because access shouldn't depend on how much money you have. Sometimes, what you need is already within reach — through the knowledge, experience and time of another woman.</p>
            <Link to="/about" className="btn-ghost">Read more about us</Link>
          </div>
        </div>
      </section>

      <section className="container-dga py-16 sm:py-24">
        <p className="eyebrow text-charcoal/60">A different way to access value</p>
        <h2 className="mt-4 max-w-3xl text-4xl leading-tight sm:text-5xl">What if the skills you have could help you access the things you need?</h2>
        <div className="mt-8 grid gap-6 text-lg text-charcoal/85 lg:grid-cols-2">
          <p>Digital Girl Africa is built around a simple idea: everyone has something valuable to contribute, and everyone has something they need.</p>
          <p>Our platform uses time credits to make that exchange possible. Instead of relying exclusively on money, members can contribute their time and skills to earn credits, then use those credits to access resources and services from across the network.</p>
        </div>
        <p className="mt-10 rounded-3xl bg-charcoal p-6 font-serif text-3xl text-ivory sm:p-8 sm:text-4xl">
          Thirty minutes. One credit. <span className="text-chartreuse">More possibilities.</span>
        </p>
      </section>

      <section className="container-dga pb-16 sm:pb-24">
        <p className="eyebrow text-charcoal/60">What you can do here</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {doItems.map((x, i) => (
            <article key={x.t} className={`flex flex-col justify-between rounded-3xl p-6 sm:p-8 ${i === 1 ? "bg-chartreuse" : "bg-paper ring-1 ring-grey"}`}>
              <div><h3 className="text-3xl">{x.t}</h3><p className="mt-3 text-charcoal/80">{x.d}</p></div>
              <Link to={x.to} className="eyebrow mt-6 inline-flex items-center gap-1 underline">{x.cta} <ArrowUpRight size={14} /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-charcoal text-ivory">
        <div className="container-dga py-16 sm:py-24">
          <p className="eyebrow text-chartreuse">How it works</p>
          <h2 className="mt-4 text-4xl sm:text-5xl">A little time can go a long way.</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([n, t, d]) => (
              <li key={n} className="border-t border-ivory/25 pt-4"><span className="font-mono text-sm text-chartreuse">{n}</span><h3 className="mt-2 text-2xl">{t}</h3><p className="mt-2 text-ivory/75">{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-dga py-16 sm:py-24">
        <h2 className="max-w-3xl text-4xl leading-tight sm:text-6xl">There is value in what you <em className="bg-chartreuse px-2 not-italic">already have.</em></h2>
        <div className="mt-8 grid gap-6 text-lg text-charcoal/85 lg:grid-cols-2">
          <p>You don't need to have everything figured out. You don't need to build everything alone. And you don't need money to be the only measure of what you can offer.</p>
          <div className="space-y-5">
            <p>Digital Girl Africa is creating new ways for women to participate in an economy built around shared value, collective knowledge and mutual support.</p>
            <p>Whether you're building a business, developing a career, working on an idea or simply looking for a little help, there's a place for you here.</p>
          </div>
        </div>
        <Link to="/join" className="btn-primary mt-8">Become a member <ArrowUpRight size={16} /></Link>
        <p className="mt-6 font-serif text-2xl">Your time has value. Let's put it to work.</p>
      </section>
    </div>
  );
}
