import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import catalogue from './data/catalogue.json';
import './style.css';

const entries = catalogue.entries.filter((entry) => entry.status === 1 && entry.id !== 1);
const indexLetters = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const entryLetter = (entry) => /^[A-Z]/.test(entry.street.trim().toUpperCase()) ? entry.street.trim()[0].toUpperCase() : '#';
const regions = catalogue.regions.filter((region) => entries.some((entry) => entry.regionId === region.id));
const addressRanges = (entry) => {
  const ranges = [];
  if (entry.oddMin !== 1 || entry.oddMax !== 999) ranges.push(entry.oddMin === 0 && entry.oddMax === 0 ? 'No odd numbers' : `Odd ${entry.oddMin}–${entry.oddMax}`);
  if (entry.evenMin !== 2 || entry.evenMax !== 998) ranges.push(entry.evenMin === 0 && entry.evenMax === 0 ? 'No even numbers' : `Even ${entry.evenMin}–${entry.evenMax}`);
  return ranges.join(' · ');
};
const regionName = (id) => catalogue.regions.find((region) => region.id === id)?.name || 'Other';
const locationDetails = (entry) => {
  const parts = [entry.suburb, regionName(entry.regionId), entry.zone, addressRanges(entry)].filter(Boolean);
  return parts.filter((part, index) => parts.findIndex((other) => other.toLowerCase() === part.toLowerCase()) === index).join(' · ');
};

function App() {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('all');
  const [driver, setDriver] = useState('all');
  const drivers = useMemo(() => [...new Set(entries.filter((entry) => region === 'all' || entry.regionId === Number(region)).map((entry) => entry.driver?.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [region]);
  const results = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return entries.filter((entry) => {
      const text = [entry.street, entry.driver, entry.suburb, entry.zone].join(' ').toLowerCase();
      return (region === 'all' || entry.regionId === Number(region)) && (driver === 'all' || entry.driver?.trim() === driver) && terms.every((term) => text.includes(term));
    }).sort ( (a, b) => a.street.localeCompare(b.street, undefined, { numeric: true }) );
  }, [query, region, driver]);
  const firstByLetter = useMemo(() => {
    const first = {};
    for (const entry of results) first[entryLetter(entry)] ??= entry.id;
    return first;
  }, [results]);
  const jumpToLetter = (letter) => {
    if (firstByLetter[letter] != null) document.getElementById(`entry-${firstByLetter[letter]}`)?.scrollIntoView({ block: 'start' });
  };
  const dragIndex = (event) => {
    if (event.buttons === 0 && event.pointerType !== 'touch') return;
    const button = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-index-letter]');
    if (button) jumpToLetter(button.dataset.indexLetter);
  };
  const reset = () => { setQuery(''); setRegion('all'); setDriver('all'); };
  return <div className="app">
    <header className="topbar"><h1>Parcel Catalogue</h1></header>
    <main>
      <section className="directory" aria-label="Parcel sorting directory">
        <div className="filters">
          <label className="search"><span className="sr-only">Search streets, couriers, suburbs or zones</span><span className="search-icon" aria-hidden="true">⌕</span><input type="search" placeholder="Search street or courier" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <div className="filter-row">
            <label className="select-wrap"><span className="sr-only">Filter by region</span><select value={region} onChange={(event) => {setRegion(event.target.value); setDriver('all');}}><option value="all">All regions</option>{regions.map((item) => <option key={item.id} value={item.id}>{item.name.replace(/^./, (c) => c.toUpperCase())}</option>)}</select></label>
            <label className="select-wrap"><span className="sr-only">Filter by courier</span><select value={driver} onChange={(event) => setDriver(event.target.value)}><option value="all">All couriers</option>{drivers.map((name) => <option key={name}>{name}</option>)}</select></label>
            <button className="reset" onClick={reset}>Reset</button>
          </div>
        </div>
        <div className="results-meta" aria-live="polite">{results.length.toLocaleString()} {results.length === 1 ? 'result' : 'results'}</div>
        <div className="results-table"><table><thead><tr><th scope="col">Street / location</th><th scope="col">Courier</th></tr></thead><tbody>{results.map((entry) => <tr key={entry.id} id={`entry-${entry.id}`}><td className={entry.bold ? 'street bold' : 'street'}>{entry.street}<small>{locationDetails(entry)}</small></td><td className="courier">{entry.driver || '—'}</td></tr>)}</tbody></table></div>
        <nav className="section-index" aria-label="Jump to street initial" onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); dragIndex(event); }} onPointerMove={dragIndex}>
          {indexLetters.map((letter) => <button key={letter} type="button" data-index-letter={letter} aria-label={`Jump to ${letter === '#' ? 'numbered streets' : letter}`} disabled={firstByLetter[letter] == null} onClick={() => jumpToLetter(letter)}>{letter}</button>)}
        </nav>
        {results.length === 0 && <div className="empty"><p>No routes found.</p><button onClick={reset}>Clear filters</button></div>}
      </section>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
