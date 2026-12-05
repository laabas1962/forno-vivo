import React, { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowRight, MapPin } from 'lucide-react';
import LazyPizzaCanvas from '../3d/LazyPizzaCanvas';

const INGREDIENTS = [
  { name: 'TOMATO', className: 'ingredient-tomato', icon: '✹' },
  { name: 'MOZZARELLA', className: 'ingredient-cheese', icon: '◌' },
  { name: 'BASIL', className: 'ingredient-basil', icon: '❋' },
  { name: 'OLIVE OIL', className: 'ingredient-oil', icon: '◡' },
];

export function IngredientsSection() {
  const stageRef = useRef(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const element = stageRef.current;
    if (!element || !('IntersectionObserver' in window)) { setActive(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setActive(true); observer.disconnect(); }
    }, { threshold: 0.25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <section className="ingredients-section">
    <div className="ingredients-topline"><span className="section-kicker">04 / THE GOOD STUFF</span><span>SCROLL TO BRING IT TOGETHER <ArrowDownRight size={18} /></span></div>
    <h2>IT STARTS WITH<br /><em>THE GOOD STUFF.</em></h2>
    <p className="ingredients-intro">A few simple favourites. One very good beginning.</p>
    <div ref={stageRef} className={`ingredients-stage ${active ? 'is-active' : ''}`} aria-label="Tomato, mozzarella, basil and olive oil around a pizza base">
      <div className="dough-base"><span>FORNO<br />VIVO</span></div>
      {INGREDIENTS.map((ingredient, i) => <div key={ingredient.name} className={`ingredient-piece ${ingredient.className}`} style={{ '--piece-delay': `${i * 180}ms` }}>
        <span className="ingredient-shape">{ingredient.icon}</span><span className="ingredient-name">{ingredient.name}</span>
      </div>)}
      <span className="ingredient-doodle doodle-one">✳</span><span className="ingredient-doodle doodle-two">✳</span>
    </div>
    <div className="ingredients-caption"><span>01 — GATHER</span><span>THE START OF SOMETHING DELICIOUS</span><span>02 — ENJOY</span></div>
  </section>;
}

export function PizzaLabSection() {
  return <section id="pizza-workshop" className="pizza-lab-section">
    <div className="pizza-lab-copy"><span className="section-kicker">05 / YOUR TURN</span>
      <h2>WHY FOLLOW A RECIPE WHEN YOU CAN <em>CREATE YOUR OWN?</em></h2>
      <p>Make it your way in the Pizza Lab. Choose your favourites and bring your pizza to life.</p>
      <a className="lab-cta" href="/lab">ENTER THE PIZZA LAB <ArrowRight size={18} /></a>
    </div>
    <div className="pizza-lab-art" aria-label="A pizza ready for your own finishing touches">
      <div className="lab-sticker">YOUR<br />PIZZA<br /><span>YOUR RULES</span></div>
      <LazyPizzaCanvas recipe="margherita" scale={1.25} cameraZ={5.1} className="lab-pizza-canvas" />
      <span className="lab-art-caption">A LITTLE ROOM FOR YOUR IMAGINATION ↗</span>
    </div>
  </section>;
}

export function FornoSection() {
  return <section className="forno-section">
    <div className="forno-visual" role="img" aria-label="Illustrated warm glowing pizza oven">
      <div className="oven-glow" /><div className="oven-arch"><div className="oven-fire"><i /><i /><i /></div></div>
      <span className="oven-wordmark">IL FORNO</span>
    </div>
    <div className="forno-copy"><span className="section-kicker">06 / THE FORNO</span>
      <h2>A LITTLE PASSION.<br /><em>A LOT OF PIZZA.</em></h2>
      <p>Forno Vivo. A place for pizza, a table, and the people around it.</p>
      <a href="#visit-section" className="text-link">COME SAY CIAO <ArrowRight size={17} /></a>
    </div>
  </section>;
}

export function VisitSection() {
  return <section id="visit-section" className="visit-section">
    <div className="visit-heading"><span className="section-kicker">WHERE TO FIND US</span><h2>Your next pizza<br />is <em>closer than you think.</em></h2><span className="visit-pin"><MapPin size={22} /></span></div>
    <div className="visit-details">
      <div>
        <span className="visit-label">FIND FORNO VIVO</span>
        <p>248 South Congress Ave<br />Austin, TX 78704</p>
        <a
          className="visit-label"
          href="https://www.google.com/maps/search/?api=1&query=248+South+Congress+Ave+Austin+TX+78704"
          target="_blank"
          rel="noopener noreferrer"
          style={{ textDecoration: 'none' }}
        >
          GET DIRECTIONS ↗
        </a>
      </div>
      <div>
        <span className="visit-label">OPENING HOURS</span>
        <p>Friday: 14:00 – 01:00<br />Sat – Thu: 10:30 – 00:00</p>
        <span className="visit-small">Walk-ins welcome · Hot delivery daily.</span>
      </div>
    </div>
  </section>;
}

export function SiteFooter() {
  return <footer className="site-footer">
    <a className="footer-logo" href="#top">FORNO<br /><em>VIVO.</em></a>
    <nav aria-label="Footer navigation"><a href="/menu">MENU</a><a href="/lab">PIZZA LAB</a><a href="#visit-section">LOCATION</a></nav>
    <span className="footer-note">GOOD PIZZA. GOOD COMPANY. © 2026 FORNO VIVO</span>
  </footer>;
}

export function CatalogPage({ onAddToCart }) {
  const [notice, setNotice] = useState('');
  return <main className="catalog-page"><a className="catalog-back" href="/">← BACK TO FORNO VIVO</a><span className="section-kicker">THE FORNO VIVO MENU</span><h1>GOOD THINGS<br /><em>ON THE TABLE.</em></h1>
    <p className="catalog-intro">Our signature pizzas. Made for sharing (if you feel like it).</p>
    {notice && <p className="catalog-notice" role="status">{notice}</p>}
    <div className="catalog-list">{[
      ['Margherita', 'Tomato, mozzarella and basil.', '€ 12.50', 'margherita'],
      ['Diavola', 'Spicy salami, mozzarella and tomato.', '€ 15.00', 'diavola'],
      ['Burrata', 'Burrata, cherry tomatoes and basil.', '€ 17.50', 'burrata'],
    ].map(([name, description, price, id], index) => <article key={id} className="catalog-item"><span>0{index + 1}</span><div><h2>{name}</h2><p>{description}</p></div><strong>{price}</strong><button onClick={() => { onAddToCart({ name }); setNotice(`${name} added to your order.`); }}>ORDER <ArrowRight size={16} /></button></article>)}</div>
    <a className="catalog-back catalog-bottom" href="/">BACK TO THE EXPERIENCE <ArrowRight size={16} /></a>
  </main>;
}

export function LabPage({ onAddToCart }) {
  const [selected, setSelected] = useState(['Tomato', 'Mozzarella', 'Basil']);
  const [notice, setNotice] = useState('');
  const options = ['Tomato', 'Mozzarella', 'Basil', 'Olive oil', 'Spicy salami', 'Burrata', 'Cherry tomatoes'];
  const toggle = (ingredient) => setSelected((current) => current.includes(ingredient)
    ? current.filter((item) => item !== ingredient)
    : [...current, ingredient]);
  return <main className="lab-page">
    <a className="catalog-back" href="/">← BACK TO FORNO VIVO</a>
    <span className="section-kicker">THE PIZZA LAB</span>
    <h1>MAKE IT<br /><em>YOUR OWN.</em></h1>
    <p className="catalog-intro">Start with the ingredients you love. Tap to add or remove them from your pizza.</p>
    <div className="lab-builder">
      <div className="lab-dough-preview" aria-label={`Pizza with ${selected.join(', ') || 'no toppings selected'}`}>
        <div className="lab-dough-center"><span>FORNO<br />VIVO</span></div>
        {selected.map((item, index) => <span key={item} className={`lab-topping topping-${index % 7}`} title={item}>{item === 'Basil' ? '✿' : item === 'Olive oil' ? '◦' : item === 'Mozzarella' || item === 'Burrata' ? '●' : item === 'Cherry tomatoes' ? '✹' : '●'}</span>)}
      </div>
      <div className="lab-options"><span className="section-kicker">PICK YOUR TOPPINGS</span><div className="lab-option-list">{options.map((ingredient) => <button type="button" key={ingredient} className={selected.includes(ingredient) ? 'selected' : ''} aria-pressed={selected.includes(ingredient)} onClick={() => toggle(ingredient)}><span>{selected.includes(ingredient) ? '✓' : '+'}</span>{ingredient}</button>)}</div>
        <div className="lab-selection"><span className="visit-label">YOUR PIZZA</span><p>{selected.length ? selected.join(' · ') : 'A blank canvas. Add what you love.'}</p><button className="signature-order-button" type="button" onClick={() => { const name = selected.length ? selected.join(' + ') : 'Your Pizza Lab creation'; onAddToCart({ name }); setNotice(`Added to your order: ${name}.`); }}>ADD YOUR CREATION <ArrowRight size={17} /></button></div>
      </div>
    </div>
    {notice && <p className="lab-notice" role="status">{notice}</p>}
  </main>;
}
