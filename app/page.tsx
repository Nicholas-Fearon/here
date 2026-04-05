import { ArrowRight, Lock, Search, Upload } from "lucide-react";
import Link from "next/link";

import { Brand } from "@/components/brand";

export default function HomePage() {
  return (
    <main className="marketing-shell">
      <section className="marketing-hero panel">
        <Brand />

        <div className="hero-copy">
          <p className="eyebrow">Document hub</p>
          <h2>Keep every important document exactly where you expect it.</h2>
          <p className="lead">
            Here gives you tidy folders and quick search so your passport,
            bills, and identity documents are never buried.
          </p>

          <div className="hero-actions">
            <Link className="primary-button" href="/dashboard">
              Open dashboard
            </Link>

            <Link className="ghost-button" href="/dashboard">
              Go to library
            </Link>
          </div>
        </div>
      </section>

      <section className="feature-grid">
        <article className="panel feature-card">
          <Upload size={22} />
          <h3>Upload once</h3>
          <p>Store PDFs, scans, and photos directly in your browser for the MVP.</p>
        </article>
        <article className="panel feature-card">
          <Lock size={22} />
          <h3>Simple MVP</h3>
          <p>Skip auth for now and focus on the core upload, organize, and search flow.</p>
        </article>
        <article className="panel feature-card">
          <Search size={22} />
          <h3>Search quickly</h3>
          <p>Find items by document name, folder, or custom tags.</p>
        </article>
      </section>

      <section className="panel cta-banner">
        <div>
          <p className="eyebrow">Built for real-life paperwork</p>
          <h3>Water bill today, passport tomorrow, tax letter next week.</h3>
        </div>
        <Link className="primary-button" href="/dashboard">
          Go to Here
          <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}
