import React, { useState, useRef, useCallback, useEffect } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { ChevronLeft, ChevronRight, Plus, Minus, ShoppingBag, X, Flame } from 'lucide-react';
import './PizzaMenuBook.css';

/* ─── Import pizza photos from src/components/3d/munupic ─────────── */
import imgMargherita from '../3d/munupic/Margarita.jpg';
import imgMarinara from '../3d/munupic/marinara.jpg';
import imgNeapolitan from '../3d/munupic/Neapolitan.jpg';
import imgPepperoni from '../3d/munupic/peporoni.jpg';
import imgFunghi from '../3d/munupic/fughi.jpg';
import imgVeggie from '../3d/munupic/Veggie.jpg';
import imgSpinachFeta from '../3d/munupic/spannishandfeta.jpg';
import imgHawaiian from '../3d/munupic/hawain.jpg';
import imgBuffaloChicken from '../3d/munupic/BuffaloChicken.jpg';
import imgPestoChicken from '../3d/munupic/pistochicken.jpg';
import imgMexican from '../3d/munupic/Mexican.jpg';
import imgMeatLovers from '../3d/munupic/meatlover .jpg';
import imgSupreme from '../3d/munupic/Supreme.jpg';
import imgAlgerianSpecial from '../3d/munupic/algerianspetial.jpg';
import imgTuna from '../3d/munupic/1083326885394953380.jpg';

/* ─── Vibrant Menu Sections (all 15 pizzas from munupic) ──────────── */
const MENU_SECTIONS = [
  {
    pageNum: '02',
    badge: '01 · CLASSICS',
    title: 'LOS CLÁSICOS',
    subtitle: 'Wood-fired heritage pies, blistered & bubbling',
    accent: 'yellow',
    note: '72h slow-fermented dough baked at 480 °C on volcanic stone.',
    items: [
      {
        id: 'margherita',
        name: 'Margherita',
        desc: 'San Marzano tomato, fior di latte mozzarella, fresh basil & olive oil.',
        price: 800,
        img: imgMargherita,
        tag: 'Classic',
      },
      {
        id: 'marinara',
        name: 'Marinara',
        desc: 'Crushed tomato sauce, roasted garlic, wild oregano & extra-virgin oil.',
        price: 700,
        img: imgMarinara,
        tag: 'Vegan',
      },
      {
        id: 'neapolitan',
        name: 'Neapolitan',
        desc: 'Airy charred crust, San Marzano tomato, buffalo mozzarella & sea salt.',
        price: 950,
        img: imgNeapolitan,
      },
    ],
  },
  {
    pageNum: '03',
    badge: '02 · GARDEN',
    title: 'DEL MERCADO',
    subtitle: 'Fresh market greens, roasted fungi & bold cheeses',
    accent: 'teal',
    note: 'Charred over oak embers for smoky street-market flavor.',
    items: [
      {
        id: 'funghi',
        name: 'Funghi',
        desc: 'Wood-roasted forest mushrooms, thyme, mozzarella & garlic herb oil.',
        price: 850,
        img: imgFunghi,
      },
      {
        id: 'veggie',
        name: 'Veggie',
        desc: 'Charred bell peppers, sweet red onions, black olives & mushrooms.',
        price: 900,
        img: imgVeggie,
      },
      {
        id: 'spinach-feta',
        name: 'Spinach & Feta',
        desc: 'Baby spinach, creamy aged feta, mozzarella & roasted garlic.',
        price: 1050,
        img: imgSpinachFeta,
        tag: 'Chef Pick',
      },
    ],
  },
  {
    pageNum: '04',
    badge: '03 · POLLO',
    title: 'POLLO & FIRE',
    subtitle: 'Smoky, tangy & herb-roasted chicken specials',
    accent: 'orange',
    note: 'Marinated free-range chicken roasted fresh to order.',
    items: [
      {
        id: 'pesto-chicken',
        name: 'Pesto Chicken',
        desc: 'Roasted chicken breast, vibrant basil pesto & melted mozzarella.',
        price: 1150,
        img: imgPestoChicken,
      },
      {
        id: 'buffalo-chicken',
        name: 'Buffalo Chicken',
        desc: 'Wood-fired chicken, tangy cayenne buffalo glaze & mozzarella.',
        price: 1100,
        img: imgBuffaloChicken,
        spicy: true,
      },
      {
        id: 'hawaiian',
        name: 'Hawaiian',
        desc: 'Smoked chicken, caramelized golden pineapple & mozzarella.',
        price: 1000,
        img: imgHawaiian,
      },
    ],
  },
  {
    pageNum: '05',
    badge: '04 · PICANTE',
    title: 'CARNES & HEAT',
    subtitle: 'Bold cured meats, jalapeños & fiery spices',
    accent: 'red',
    note: 'Turn up the heat — ask for extra house chili oil!',
    items: [
      {
        id: 'pepperoni',
        name: 'Pepperoni',
        desc: 'Crisp cupped pepperoni, fior di latte mozzarella & rich tomato.',
        price: 1000,
        img: imgPepperoni,
        tag: 'Best Seller',
      },
      {
        id: 'mexican',
        name: 'Mexican',
        desc: 'Spiced beef, jalapeños, charred peppers, red onions & mozzarella.',
        price: 1200,
        img: imgMexican,
        spicy: true,
      },
      {
        id: 'meat-lovers',
        name: 'Meat Lovers',
        desc: 'Spiced beef, roasted chicken, pepperoni & double mozzarella.',
        price: 1300,
        img: imgMeatLovers,
      },
    ],
  },
  {
    pageNum: '06',
    badge: '05 · HOUSE',
    title: 'ESPECIALES',
    subtitle: 'Our loudest, proudest house signatures',
    accent: 'green',
    note: 'Crafted exclusively in the Forno Vivo kitchen.',
    items: [
      {
        id: 'supreme',
        name: 'Supreme',
        desc: 'Pepperoni, beef, mushrooms, peppers, onions, olives & mozzarella.',
        price: 1350,
        img: imgSupreme,
        tag: 'Loaded',
      },
      {
        id: 'algerian-special',
        name: 'Algerian Special',
        desc: 'Signature square-cut carrée: spiced tomato reduction, black olives, green peppers & fresh parsley.',
        price: 950,
        img: imgAlgerianSpecial,
        tag: 'House Special',
      },
      {
        id: 'tuna',
        name: 'Tonno & Cipolla',
        desc: 'Mediterranean tuna, sweet red onion, fresh parsley & mozzarella.',
        price: 1100,
        img: imgTuna,
      },
    ],
  },
];

/* ─── Stop flipbook drag when interacting with buttons ────────────── */
const stopFlipPropagation = (e) => {
  e.stopPropagation();
};

/* ─── Hard Front Cover ────────────────────────────────────────────── */
const FrontCover = React.forwardRef((props, ref) => (
  <div ref={ref} className="pmb-sheet pmb-cover-sheet" data-density="hard">
    <div className="pmb-cover-fiesta">
      <div className="pmb-cover-tiles-top" aria-hidden="true" />
      <div className="pmb-cover-spine-crease" />

      <div className="pmb-cover-inner">
        <div className="pmb-cover-pill">WOOD-FIRED · 480 °C</div>

        <div className="pmb-cover-emblem">
          <Flame size={30} strokeWidth={2.2} />
        </div>

        <div className="pmb-cover-brand">FORNO VIVO</div>
        <h2 className="pmb-cover-heading">MENU</h2>
        <p className="pmb-cover-script">Hot out of the brick oven!</p>

        <div className="pmb-cover-tags">
          <span>PIZZA</span>
          <span>•</span>
          <span>SPICE</span>
          <span>•</span>
          <span>FIESTA</span>
        </div>
      </div>

      <div className="pmb-cover-tiles-bottom" aria-hidden="true" />
    </div>
  </div>
));
FrontCover.displayName = 'FrontCover';

/* ─── Hard Back Cover ─────────────────────────────────────────────── */
const BackCover = React.forwardRef((props, ref) => (
  <div ref={ref} className="pmb-sheet pmb-cover-sheet" data-density="hard">
    <div className="pmb-cover-fiesta">
      <div className="pmb-cover-tiles-top" aria-hidden="true" />
      <div className="pmb-cover-inner pmb-back-inner">
        <div className="pmb-cover-emblem pmb-cover-emblem--sm">
          <Flame size={22} strokeWidth={2.2} />
        </div>
        <div className="pmb-cover-brand">FORNO VIVO</div>
        <p className="pmb-back-quote">
          One slice is never enough.
        </p>
        <div className="pmb-cover-pill">OPEN DAILY · 11:30 – 23:30</div>
      </div>
      <div className="pmb-cover-tiles-bottom" aria-hidden="true" />
    </div>
  </div>
));
BackCover.displayName = 'BackCover';

/* ─── Page 1: Logo Page ───────────────────────────────────────────── */
const PrefacePage = React.forwardRef((props, ref) => (
  <div ref={ref} className="pmb-sheet pmb-paper-sheet pmb-paper-sheet--left">
    <div className="pmb-papel-strip" aria-hidden="true" />
    <div className="pmb-gutter-shadow pmb-gutter-shadow--right" />

    <div
      className="pmb-page-frame"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        textAlign: 'center',
        gap: '14px',
      }}
    >
      <div
        style={{
          width: '84px',
          height: '84px',
          borderRadius: '50%',
          background: '#FEB914',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 24px rgba(178, 18, 54, 0.25)',
          border: '3px solid #181818',
        }}
      >
        <Flame size={42} color="#B21236" fill="#B21236" />
      </div>
      <div
        style={{
          fontFamily: "'Archivo', sans-serif",
          fontWeight: 900,
          fontSize: '2.1rem',
          letterSpacing: '-0.03em',
          textTransform: 'uppercase',
          color: '#B21236',
        }}
      >
        FORNO VIVO
      </div>
    </div>
  </div>
));
PrefacePage.displayName = 'PrefacePage';

/* ─── Menu Dish Row ───────────────────────────────────────────────── */
function DishRow({ item, qty, onAdd, onUpdateQty }) {
  const outOfStock = item.available === false || (typeof item.stock === 'number' && item.stock <= 0);
  const atStockLimit = typeof item.stock === 'number' && qty >= item.stock;

  return (
    <article className="pmb-dish">
      <div className="pmb-dish-thumb-wrap">
        <img
          src={item.img}
          alt={item.name}
          className="pmb-dish-thumb"
          loading="lazy"
        />
      </div>

      <div className="pmb-dish-body">
        <div className="pmb-dish-head">
          <div className="pmb-dish-title-group">
            <h4 className="pmb-dish-name">{item.name}</h4>
            {item.tag && <span className="pmb-dish-tag">{item.tag}</span>}
            {item.spicy && <span className="pmb-dish-tag pmb-dish-tag--spicy">🌶 Spicy</span>}
            {typeof item.stock === 'number' && (
              <span className="pmb-dish-tag">
                {outOfStock ? 'Sold out' : `${item.stock} left`}
              </span>
            )}
          </div>
          <span className="pmb-dish-price">{item.price} DA</span>
        </div>

        <p className="pmb-dish-desc">{item.desc}</p>

        <div className="pmb-dish-actions">
          {qty > 0 ? (
            <div
              className="pmb-qty-stepper"
              onPointerDown={stopFlipPropagation}
              onMouseDown={stopFlipPropagation}
              onTouchStart={stopFlipPropagation}
              onClick={stopFlipPropagation}
            >
              <button
                type="button"
                className="pmb-qty-btn"
                aria-label={`Remove one ${item.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateQty(item.id, -1);
                }}
              >
                <Minus size={12} strokeWidth={3} />
              </button>
              <span className="pmb-qty-val">{qty}</span>
              <button
                type="button"
                className="pmb-qty-btn"
                disabled={atStockLimit}
                aria-label={`Add one more ${item.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!atStockLimit) onAdd(item);
                }}
              >
                <Plus size={12} strokeWidth={3} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="pmb-add-btn"
              disabled={outOfStock}
              style={outOfStock ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
              onPointerDown={stopFlipPropagation}
              onMouseDown={stopFlipPropagation}
              onTouchStart={stopFlipPropagation}
              onClick={(e) => {
                e.stopPropagation();
                if (!outOfStock) onAdd(item);
              }}
            >
              <Plus size={13} strokeWidth={2.8} />
              <span>{outOfStock ? 'Sold Out' : 'Add'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

/* ─── Interior Menu Page ──────────────────────────────────────────── */
const MenuSectionPage = React.forwardRef(({ section, side, cartItems, productsMap = {}, onAdd, onUpdateQty }, ref) => (
  <div ref={ref} className={`pmb-sheet pmb-paper-sheet pmb-paper-sheet--${side}`}>
    <div className="pmb-papel-strip" aria-hidden="true" />
    <div
      className={`pmb-gutter-shadow ${
        side === 'left' ? 'pmb-gutter-shadow--right' : 'pmb-gutter-shadow--left'
      }`}
    />

    <div className="pmb-page-frame">
      <header className="pmb-section-header">
        <h3 className="pmb-section-title">{section.title}</h3>
        <p className="pmb-section-sub">{section.subtitle}</p>
      </header>

      <div className="pmb-dish-list">
        {section.items.map((item) => {
          const live = productsMap[item.name.toLowerCase()];
          const mergedItem = live
            ? { ...item, pizzaId: live.id, price: live.price, stock: live.stock, available: live.available }
            : item;
          const qty = cartItems.find((c) => c.id === mergedItem.id || (live && c.pizzaId === live.id))?.qty || 0;
          return (
            <DishRow
              key={mergedItem.id}
              item={mergedItem}
              qty={qty}
              onAdd={onAdd}
              onUpdateQty={onUpdateQty}
            />
          );
        })}
      </div>
    </div>
  </div>
));
MenuSectionPage.displayName = 'MenuSectionPage';

/* ─── Main Flipbook Modal ─────────────────────────────────────────── */
export default function PizzaMenuBook({
  onClose,
  onAddToCart,
  onUpdateQty,
  cartItems = [],
  cartCount = 0,
  onOpenCart,
  productsMap = {},
}) {
  const flipBookRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(8);

  const handleAdd = useCallback(
    (pizza) => {
      onAddToCart(pizza);
    },
    [onAddToCart]
  );

  const goPrev = useCallback(() => {
    flipBookRef.current?.pageFlip()?.flipPrev();
  }, []);

  const goNext = useCallback(() => {
    flipBookRef.current?.pageFlip()?.flipNext();
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, goNext, goPrev]);

  const onFlip = useCallback((e) => {
    setCurrentPage(e.data);
  }, []);

  const onInit = useCallback(() => {
    const count = flipBookRef.current?.pageFlip()?.getPageCount?.();
    if (count) setTotalPages(count);
  }, []);

  const pageLabel =
    currentPage === 0
      ? 'Cover'
      : currentPage >= totalPages - 1
      ? 'Back Cover'
      : `Page ${currentPage} of ${totalPages - 2}`;

  return (
    <div
      className="pmb-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Forno Vivo Pizza Menu"
    >
      <div className="pmb-stage">
        {/* Top bar */}
        <div className="pmb-topbar">
          <div className="pmb-topbar-brand">
            <span className="pmb-topbar-title">FORNO VIVO</span>
            <span className="pmb-topbar-hint">Drag a corner or use arrows to flip</span>
          </div>

          <div className="pmb-topbar-actions">
            {onOpenCart && (
              <button
                type="button"
                className="pmb-cart-pill"
                onClick={() => {
                  onClose();
                  onOpenCart();
                }}
              >
                <ShoppingBag size={15} />
                <span>Cart ({cartCount})</span>
              </button>
            )}
            <button
              type="button"
              className="pmb-close"
              onClick={onClose}
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* StPageFlip Book */}
        <div className="pmb-book-shell">
          <HTMLFlipBook
            ref={flipBookRef}
            width={440}
            height={600}
            size="stretch"
            minWidth={300}
            maxWidth={500}
            minHeight={420}
            maxHeight={660}
            maxShadowOpacity={0.5}
            showCover={true}
            mobileScrollSupport={true}
            drawShadow={true}
            flippingTime={750}
            usePortrait={true}
            startZIndex={10}
            autoSize={true}
            clickEventForward={true}
            useMouseEvents={true}
            swipeDistance={30}
            showPageCorners={true}
            disableFlipByClick={false}
            onFlip={onFlip}
            onInit={onInit}
            className="pmb-flipbook"
          >
            <FrontCover />
            <PrefacePage />
            {MENU_SECTIONS.map((section, idx) => (
              <MenuSectionPage
                key={section.pageNum}
                section={section}
                side={idx % 2 === 0 ? 'right' : 'left'}
                cartItems={cartItems}
                productsMap={productsMap}
                onAdd={handleAdd}
                onUpdateQty={onUpdateQty}
              />
            ))}
            <BackCover />
          </HTMLFlipBook>
        </div>

        {/* Bottom navigation */}
        <div className="pmb-nav">
          <button
            type="button"
            className="pmb-nav-btn"
            onClick={goPrev}
            disabled={currentPage === 0}
          >
            <ChevronLeft size={16} />
            <span>Prev</span>
          </button>

          <span className="pmb-nav-info">{pageLabel}</span>

          <button
            type="button"
            className="pmb-nav-btn"
            onClick={goNext}
            disabled={currentPage >= totalPages - 1}
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
