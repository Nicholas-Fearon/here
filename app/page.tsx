import { ArrowRight, Lock, Search, Upload } from "lucide-react";
import Link from "next/link";

import { Brand } from "@/components/brand";

export default function HomePage() {
  return (
    <main className="marketing-shell">
      <section className="marketing-hero panel">
        <div className="hero-stack">
          <Brand />

          <div className="hero-status-card">
            <div className="status-chip">Local-first MVP</div>
            <div className="hero-metrics">
              <div>
                <strong>Organize</strong>
                <span>folders for bills, ID, travel, and records</span>
              </div>
              <div>
                <strong>Search</strong>
                <span>fast lookups by name, tag, and folder</span>
              </div>
              <div>
                <strong>Open</strong>
                <span>documents directly from your browser library</span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-copy">
          <p className="eyebrow">Document hub</p>
          <h2>Keep every important document exactly where you expect it.</h2>
          <p className="lead">
            A clean personal archive for passports, bills, letters, and records.
            Built to feel simple, structured, and easy to trust.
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
          <p>Keep PDFs, scans, and photos in a single local library with no setup overhead.</p>
        </article>
        <article className="panel feature-card">
          <Lock size={22} />
          <h3>Clear structure</h3>
          <p>Use folders and tags to keep important paperwork organized without clutter.</p>
        </article>
        <article className="panel feature-card">
          <Search size={22} />
          <h3>Search quickly</h3>
          <p>Find documents fast by filename, folder, or custom tags as your library grows.</p>
        </article>
      </section>

      <section className="panel cta-banner">
        <div>
          <p className="eyebrow">Built for real-life paperwork</p>
          <h3>One place for the documents you need now and the ones you forget until later.</h3>
        </div>
        <Link className="primary-button" href="/dashboard">
          Go to Here
          <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}
