"use client";

import { useState } from "react";

export default function PublicationsList({ pubs }: { pubs: any[] }) {
  const [limit, setLimit] = useState(6);
  const displayedPubs = pubs.slice(0, limit);

  return (
    <>
      <div className="grid gap-4">
        {displayedPubs.map((p: any, i: number) => (
          <a
            key={i}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="glass rounded-xl p-5 border border-cyan-900/20 transition-transform duration-200 transform-gpu hover:-translate-y-1 hover:shadow-lg hover:shadow-cyan-500/20 block"
            data-external-context="publications-card"
            data-publication-title={p.title}
            data-publication-url={p.url}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-medium text-lg text-primary">{p.title}</h3>
              {p.year && <span className="text-xs text-text-1 bg-white/5 px-2 py-1 rounded-md">{p.year}</span>}
            </div>
            {p.long_title && (
              <p className="text-sm text-text-1 mt-2 mb-1">{p.long_title}</p>
            )}
            <div className="text-xs mt-3 opacity-70">
              {p.venue || "Google Scholar"}
            </div>
          </a>
        ))}
      </div>
      {limit < pubs.length && (
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => setLimit((prev) => prev + 6)}
            className="px-6 py-2 rounded-full border border-cyan-500/30 text-cyan-400 font-medium hover:bg-cyan-500/10 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            Show More
          </button>
        </div>
      )}
    </>
  );
}
