import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import catalogue from './data/catalogue.json';
import './style.css';

const entries = catalogue.entries.filter((entry) => entry.status === 1 && entry.id !== 1);
const regions = catalogue.regions.filter((region) => entries.some((entry) => entry.regionId === region.id));
const addressRanges = (entry) => {
  const ranges = [];
  if (entry.oddMin !== 1 || entry.oddMax !== 999) ranges.push(`Odd ${entry.oddMin}–${entry.oddMax}`);
  if (entry.evenMin !== 2 || entry.evenMax !== 998) ranges.push(`Even ${entry.evenMin}–${entry.evenMax}`);
  return ranges.join(' · ');
};
const regionName = (id) => catalogue.regions.find((region) => region.id === id)?.name || 'Other';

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
  const reset = () => { setQuery(''); setRegion('all'); setDriver('all'); };
  return <div className="app">
    <header className="topbar"><div className="brand"><span className="brand-mark" aria-hidden="true">P<span>.</span></span><div><strong>PARCEL CATALOGUE</strong><small>SORTING DIRECTORY</small></div></div><span className="top-note"><span className="status-dot" /> STATIC DIRECTORY</span></header>
    <main>
      <section className="intro"><div><div className="eyebrow"><span /> THE SORTING DIRECTORY</div><h1>Find the right<br /><em>route, faster.</em></h1><p>Search the directory to find the courier for a street, location or delivery area.</p></div><div className="intro-aside"><span className="aside-number">01 / 01</span><span>STREETS &amp; COURIERS<br />IN ONE PLACE</span></div></section>
      <section className="directory" aria-label="Parcel sorting directory">
        <div className="section-heading"><div><span className="section-kicker">THE DIRECTORY</span><h2>Find a delivery route<span>.</span></h2></div><div className="entry-count"><strong>{entries.length.toLocaleString()}</strong><span> DIRECTORY ENTRIES</span></div></div>
        <div className="filters"><label className="search"><span className="search-icon" aria-hidden="true">⌕</span><span className="sr-only">Search streets, couriers, suburbs or zones</span><input type="search" placeholder="Search a street, courier or suburb..." value={query} onChange={(event) => setQuery(event.target.value)} /></label><label className="select-wrap"><span className="sr-only">Filter by region</span><select value={region} onChange={(event) => {setRegion(event.target.value); setDriver('all');}}><option value="all">All regions</option>{regions.map((item) => <option key={item.id} value={item.id}>{item.name.replace(/^./, (c) => c.toUpperCase())}</option>)}</select></label><label className="select-wrap"><span className="sr-only">Filter by courier</span><select value={driver} onChange={(event) => setDriver(event.target.value)}><option value="all">All couriers</option>{drivers.map((name) => <option key={name}>{name}</option>)}</select></label><button className="reset" onClick={reset}>Reset <span aria-hidden="true">↗</span></button></div>
        <div className="results-meta" aria-live="polite"><span>SHOWING <strong>{results.length.toLocaleString()}</strong> {results.length === 1 ? 'RESULT' : 'RESULTS'}</span><span>STREET DIRECTORY / A–Z</span></div>
        <div className="table-wrap"><table><thead><tr><th scope="col">STREET / LOCATION</th><th scope="col">COURIER</th><th scope="col">REGION</th><th scope="col">ZONE</th></tr></thead><tbody>{results.map((entry) => <tr key={entry.id}><td className={entry.bold ? 'street bold' : 'street'}>{entry.street}{(entry.suburb || addressRanges(entry)) && <small>{[entry.suburb, addressRanges(entry)].filter(Boolean).join(' · ')}</small>}</td><td><span className="courier">{entry.driver || '—'}</span></td><td className="region">{regionName(entry.regionId)}</td><td className="zone">{entry.zone || '—'}</td></tr>)}</tbody></table>{results.length === 0 && <div className="empty"><strong>No routes found.</strong><p>Try another search or reset your filters.</p><button onClick={reset}>Clear filters ↗</button></div>}</div>
      </section>
    </main><footer><span>PARCEL CATALOGUE <b>©</b></span><span>MADE FOR THE SORTING FLOOR</span></footer>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
