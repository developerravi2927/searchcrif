// Wrap everything to ensure DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Initialize AOS
  if (window.AOS) AOS.init({ duration: 900, offset: 100, easing: 'ease-in-out', once: true });

  /* -------------------------
     Product data (edit/extend)
     ------------------------- */
  const PRODUCTS = [
    { id:1, title:'Wooden Candle Holder', price:499, rating:5, category:'Home Decor', img:'assets/perfume.jpg', desc:'Eco-friendly and elegant design for warm ambiance.' },
    { id:2, title:'Knitted Wall Art', price:449, rating:4, category:'Wall Art', img:'assets/watch.jpg', desc:'Modern textures with traditional charm.' },
    { id:3, title:'Handcrafted Ceramic Vase', price:599, rating:3, category:'Home Decor', img:'assets/vase.jpg', desc:'A perfect centerpiece for a rustic home decor.' },
    { id:4, title:'Natural Woven Basket', price:399, rating:5, category:'Storage', img:'assets/basket.jpg', desc:'Stylish storage made from eco-friendly materials.' },
    // extras
    { id:5, title:'Terracotta Planter', price:699, rating:4, category:'Garden', img:'assets/planter.jpg', desc:'Hand-finished planter for indoor greens.' },
    { id:6, title:'Macrame Hanging', price:549, rating:5, category:'Wall Art', img:'assets/macrame.jpg', desc:'Boho macrame for airy vibes.' },
  ];

  /* -------------------------
     DOM refs
     ------------------------- */
  const grid = document.getElementById('products-grid');
  const resultCount = document.getElementById('resultCount');
  const searchInput = document.getElementById('searchInput');
  const sortSelect = document.getElementById('sortSelect');
  const priceMin = document.getElementById('priceMin');
  const priceMax = document.getElementById('priceMax');
  const minVal = document.getElementById('minVal');
  const maxVal = document.getElementById('maxVal');
  const ratingStars = document.getElementById('ratingStars');
  const ratingValue = document.getElementById('ratingValue');
  const clearBtn = document.getElementById('clearFilters');
  const applyBtn = document.getElementById('applyFilters');
  const categoryChips = document.getElementById('categoryChips');
  const cartIcon = document.getElementById('cart-icon');

  /* -------------------------
     State
     ------------------------- */
  const state = {
    q: '',
    categories: new Set(),
    price: [0, 2000],
    minRating: 0,
    sort: 'relevance'
  };

  /* -------------------------
     Utilities
     ------------------------- */
  const debounce = (fn, ms = 200) => {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  };

  /* -------------------------
     Build category chips
     ------------------------- */
  const CATEGORIES = [...new Set(PRODUCTS.map(p => p.category))];
  CATEGORIES.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'chip';
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      if (btn.classList.contains('active')) state.categories.add(cat);
      else state.categories.delete(cat);
      apply();
    });
    categoryChips.appendChild(btn);
  });

  /* -------------------------
     Price sliders sync
     ------------------------- */
  function syncPriceLabels() {
    const lo = Math.min(+priceMin.value, +priceMax.value);
    const hi = Math.max(+priceMin.value, +priceMax.value);
    minVal.textContent = lo;
    maxVal.textContent = hi;
    state.price = [lo, hi];
  }
  priceMin.addEventListener('input', syncPriceLabels);
  priceMax.addEventListener('input', syncPriceLabels);
  syncPriceLabels();

  /* -------------------------
     Rating stars behavior
     ------------------------- */
  ratingStars.querySelectorAll('.star').forEach(s => {
    s.addEventListener('click', () => {
      const v = +s.dataset.v;
      state.minRating = v;
      ratingValue.textContent = v;
      ratingStars.querySelectorAll('.star').forEach(x => x.classList.toggle('active', +x.dataset.v <= v));
      apply();
    });
  });

  /* -------------------------
     Search & Sort
     ------------------------- */
  searchInput.addEventListener('input', debounce(e => {
    state.q = e.target.value.trim().toLowerCase();
    apply();
  }, 200));

  sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    apply();
  });

  /* -------------------------
     Clear & Apply buttons
     ------------------------- */
  clearBtn.addEventListener('click', () => {
    // Reset UI
    state.q = '';
    searchInput.value = '';
    state.categories.clear();
    categoryChips.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    priceMin.value = 0;
    priceMax.value = 2000;
    syncPriceLabels();
    state.minRating = 0;
    ratingValue.textContent = '0';
    ratingStars.querySelectorAll('.star').forEach(s => s.classList.remove('active'));
    sortSelect.value = 'relevance';
    state.sort = 'relevance';
    apply();
  });

  applyBtn.addEventListener('click', apply);

  /* -------------------------
     Filtering + Sorting
     ------------------------- */
  function apply() {
    let list = PRODUCTS.filter(p => {
      const inQ = !state.q || p.title.toLowerCase().includes(state.q);
      const inCat = state.categories.size === 0 || state.categories.has(p.category);
      const inPrice = p.price >= state.price[0] && p.price <= state.price[1];
      const inRating = p.rating >= state.minRating;
      return inQ && inCat && inPrice && inRating;
    });

    switch (state.sort) {
      case 'price-asc': list.sort((a,b)=>a.price-b.price); break;
      case 'price-desc': list.sort((a,b)=>b.price-a.price); break;
      case 'rating-desc': list.sort((a,b)=>b.rating-a.rating); break;
      default:
        // relevance: prioritize title match then rating
        list.sort((a,b) => {
          const aq = a.title.toLowerCase().includes(state.q) ? 1 : 0;
          const bq = b.title.toLowerCase().includes(state.q) ? 1 : 0;
          if (bq !== aq) return bq - aq;
          return b.rating - a.rating;
        });
    }

    render(list);
  }

  /* -------------------------
     Render cards
     ------------------------- */
  function render(list) {
    grid.innerHTML = '';
    resultCount.textContent = list.length;

    list.forEach(p => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.setAttribute('data-aos', 'fade-up');

      // Build stars string
      const starsHtml = '★'.repeat(p.rating) + '☆'.repeat(5 - p.rating);

      card.innerHTML = `
        <img src="${p.img}" alt="${p.title}" />
        <h3>${p.title}</h3>
        <div class="product-meta">
          <span class="price">₹${p.price}</span>
          <span class="stars" aria-label="${p.rating} stars">${starsHtml}</span>
        </div>
        <p class="desc">${p.desc}</p>
        <div class="card-actions">
          <button class="buy-btn">Buy Now</button>
          <button class="cart-btn"><i class="fas fa-shopping-cart"></i> Add to Cart</button>
        </div>
        <div class="quick-view">
          <h4>Quick View</h4>
          <p>${p.desc}</p>
          <button class="view-btn">View Details</button>
        </div>
      `;

      // Add cart button animation
      const cartBtn = card.querySelector('.cart-btn');
      const img = card.querySelector('img');
      cartBtn.addEventListener('click', () => flyToCart(img));

      grid.appendChild(card);
    });

    // refresh AOS for newly injected nodes
    if (window.AOS) AOS.refreshHard();

    // re-init intersection observer for entrance animations
    initObserver();
  }

  /* -------------------------
     Fly to cart animation
     ------------------------- */
  function flyToCart(img) {
    if (!img) return;
    const flying = img.cloneNode(true);
    flying.classList.add('fly-img');
    document.body.appendChild(flying);
    const rect = img.getBoundingClientRect();
    flying.style.left = rect.left + 'px';
    flying.style.top = rect.top + 'px';

    const cartRect = cartIcon ? cartIcon.getBoundingClientRect() : { left: window.innerWidth - 40, top: 20 };

    // trigger reflow then animate
    requestAnimationFrame(() => {
      flying.style.left = (cartRect.left + (cartRect.width ? cartRect.width/2 : 0)) + 'px';
      flying.style.top = (cartRect.top + (cartRect.height ? cartRect.height/2 : 0)) + 'px';
      flying.style.transform = 'scale(0.12)';
      flying.style.opacity = '0';
    });

    setTimeout(() => flying.remove(), 800);
  }

  /* -------------------------
     Intersection Observer (subtle fade-up)
     ------------------------- */
  let observer;
  function initObserver() {
    // disconnect old
    if (observer) observer.disconnect();

    const cards = document.querySelectorAll('.product-card');
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = 1;
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    cards.forEach(card => {
      // initial state
      card.style.opacity = 0;
      card.style.transform = 'translateY(24px)';
      observer.observe(card);
    });
  }

  // initial render
  apply();
});
