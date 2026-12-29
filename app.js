const WHATSAPP_NUMBER = '917905644857';
const CART_STORAGE_KEY = 'gyan_engineering_cart_v1';

let selectedCategory = 'All';
let activeProduct = null;
let activeImageIndex = 0;
let cart = loadCart();

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

function buildWhatsAppProductUrl(product) {
  const text = `Hello Gyan Engineering Sales, I would like to request the price and availability for:\n\nProduct: ${product.name}\nCategory: ${product.category}\n\nPlease share the quote, specifications, and delivery details.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function renderFilters() {
  const categories = ['All', ...new Set(PRODUCTS.map((p) => p.category))];
  const container = document.getElementById('filters');
  container.innerHTML = categories
    .map(
      (c) =>
        `<button type="button" class="filter ${c === selectedCategory ? 'active' : ''}" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`
    )
    .join('');
}

function renderProducts() {
  const searchInput = document.getElementById('search');
  const clearBtn = document.getElementById('searchClear');
  const query = (searchInput?.value || '').trim().toLowerCase();

  if (clearBtn) {
    clearBtn.classList.toggle('show', query.length > 0);
  }

  renderFilters();

  const matched = PRODUCTS.filter((p) => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesQuery =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  const countEl = document.getElementById('resultCount');
  if (countEl) {
    countEl.textContent = `Showing ${matched.length} of ${PRODUCTS.length} products`;
  }

  const grid = document.getElementById('productGrid');
  if (!matched.length) {
    grid.innerHTML =
      '<div class="empty">No matching products found. Try clearing your search or selecting another category.</div>';
    return;
  }

  grid.innerHTML = matched
    .map((p) => {
      const thumb = p.images[0] || '';
      const photoBadge =
        p.images.length > 1
          ? `<span class="img-count-badge">${p.images.length} photos</span>`
          : '';
      const vidCount = (p.videos || []).length;
      const videoBadge =
        vidCount > 0
          ? `<span class="video-count-badge">▶ ${vidCount} video${vidCount > 1 ? 's' : ''}</span>`
          : '';
      return `
        <article class="product" data-product-id="${p.id}" tabindex="0" role="button" aria-label="View ${escapeHtml(p.name)} details">
          <div class="product-image">
            <img src="${thumb}" alt="${escapeHtml(p.name)} - ${escapeHtml(p.category)}" loading="lazy" decoding="async">
            ${photoBadge}
            ${videoBadge}
          </div>
          <div class="product-info">
            <p class="category">${escapeHtml(p.category)}</p>
            <h3>${escapeHtml(p.name)}</h3>
            <div class="product-footer">
              <span class="price-link">View & Request Price →</span>
              <button type="button" class="add-btn" data-add-id="${p.id}" aria-label="Add ${escapeHtml(p.name)} to enquiry cart" title="Add to Enquiry Cart">+</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function openProductPage(productId, updateHash = true) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) {
    showCatalogView(false);
    return;
  }

  activeProduct = product;
  activeImageIndex = 0;

  if (updateHash) {
    window.location.hash = `product/${product.id}`;
  }

  document.getElementById('catalogView').hidden = true;
  const productView = document.getElementById('productView');
  productView.hidden = false;

  // Update SEO document title & meta description dynamically
  document.title = `${product.name} | Gyan Engineering Sales`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', `${product.name} (${product.category}) — ${product.description}`);
  }

  renderProductDetail(product);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showCatalogView(scrollTarget = null) {
  activeProduct = null;
  document.getElementById('productView').hidden = true;
  document.getElementById('catalogView').hidden = false;

  document.title = 'Gyan Engineering Sales | Industrial Tools, Construction & Agro Machinery';
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute(
      'content',
      'Gyan Engineering Sales, Lucknow — Authorized supplier of airless paint sprayers, construction machinery, agricultural tillers, welding machines, car washers, and Jal Jeevan Mission HDPE jointing equipment. Request prices directly on WhatsApp.'
    );
  }

  if (scrollTarget) {
    const el = document.getElementById(scrollTarget);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }
}

function renderProductDetail(product) {
  const images = product.images.length ? product.images : [''];
  const currentImg = images[activeImageIndex] || images[0];
  const waUrl = buildWhatsAppProductUrl(product);

  const related = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  const thumbsHtml =
    images.length > 1
      ? `<div class="gallery-thumbs">
          ${images
            .map(
              (src, idx) => `
              <button type="button" class="thumb-btn ${idx === activeImageIndex ? 'active' : ''}" data-thumb-idx="${idx}" aria-label="View image ${idx + 1} of ${escapeHtml(product.name)}">
                <img src="${src}" alt="${escapeHtml(product.name)} view ${idx + 1}" loading="lazy">
              </button>
            `
            )
            .join('')}
        </div>`
      : '';

  const navArrowsHtml =
    images.length > 1
      ? `<button type="button" class="gallery-nav prev" id="galleryPrev" aria-label="Previous image">‹</button>
         <button type="button" class="gallery-nav next" id="galleryNext" aria-label="Next image">›</button>`
      : '';

  const highlightsHtml = (product.highlights || [])
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');

  const relatedHtml = related.length
    ? `<section class="related-section">
        <p class="eyebrow">MORE IN ${escapeHtml(product.category)}</p>
        <h2>RELATED <em>EQUIPMENT</em></h2>
        <div class="grid">
          ${related
            .map(
              (p) => `
              <article class="product" data-product-id="${p.id}" tabindex="0" role="button" aria-label="View ${escapeHtml(p.name)}">
                <div class="product-image">
                  <img src="${p.images[0] || ''}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async">
                </div>
                <div class="product-info">
                  <p class="category">${escapeHtml(p.category)}</p>
                  <h3>${escapeHtml(p.name)}</h3>
                  <div class="product-footer">
                    <span class="price-link">View & Request Price →</span>
                    <button type="button" class="add-btn" data-add-id="${p.id}" aria-label="Add ${escapeHtml(p.name)} to enquiry cart">+</button>
                  </div>
                </div>
              </article>
            `
            )
            .join('')}
        </div>
      </section>`
    : '';

  document.getElementById('productView').innerHTML = `
    <div class="product-page">
      <div class="breadcrumb-bar">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="#home" data-nav="home">Home</a>
          <span>/</span>
          <a href="#products" data-nav="products" data-filter-cat="${escapeHtml(product.category)}">${escapeHtml(product.category)}</a>
          <span>/</span>
          <span>${escapeHtml(product.name)}</span>
        </nav>
        <button type="button" class="back-btn" id="backToCatalogBtn">← Back to Catalogue</button>
      </div>

      <article class="product-detail-card">
        <div class="gallery-col">
          <div class="gallery-main" id="galleryMain" title="Click to zoom image">
            <img id="mainProductImg" src="${currentImg}" alt="${escapeHtml(product.name)} - Gyan Engineering Sales">
            ${navArrowsHtml}
          </div>
          ${thumbsHtml}
        </div>

        <div class="detail-meta">
          <span class="category-pill">${escapeHtml(product.category)}</span>
          <h1>${escapeHtml(product.name)}</h1>

          <div class="detail-price-box">
            <div>
              <strong>Price on Request</strong><br>
              <span>Wholesale & retail quotes available with pan-India dispatch from Lucknow.</span>
            </div>
          </div>

          <p class="detail-desc">${escapeHtml(product.description)}</p>

          ${
            highlightsHtml
              ? `<p class="detail-section-title">Key Highlights</p>
                 <ul class="detail-highlights">${highlightsHtml}</ul>`
              : ''
          }

          ${
            product.applications
              ? `<div class="detail-applications">
                   <strong>Ideal Applications:</strong> ${escapeHtml(product.applications)}
                 </div>`
              : ''
          }

          <div class="detail-actions">
            <a class="btn btn-whatsapp" href="${waUrl}" target="_blank" rel="noopener noreferrer">
              Request Price on WhatsApp <span>↗</span>
            </a>
            <button type="button" class="btn btn-outline" id="detailAddCartBtn">
              Add to Enquiry Cart +
            </button>
          </div>
        </div>
      </article>

      ${
        (product.videos || []).length
          ? `<section class="product-videos" aria-label="Product YouTube videos">
              <div class="product-videos-head">
                <div>
                  <p class="eyebrow">DEMO &amp; SETUP GUIDES</p>
                  <h2>PRODUCT <em>VIDEOS.</em></h2>
                </div>
                <a class="btn btn-youtube" href="https://www.youtube.com/channel/UCdr6s9exyXhkuqUr1RKLYuw" target="_blank" rel="noopener noreferrer">
                  Channel <span>↗</span>
                </a>
              </div>
              <div class="video-grid">
                ${product.videos
                  .map(
                    (v) => `
                  <article class="video-card">
                    <button type="button" class="video-thumb" data-play-video="${escapeHtml(v.id)}" data-video-title="${escapeHtml(v.title)}" aria-label="Play ${escapeHtml(v.title)}">
                      <img src="https://i.ytimg.com/vi/${escapeHtml(v.id)}/hqdefault.jpg" alt="${escapeHtml(v.title)}" loading="lazy">
                      <span class="video-play-btn" aria-hidden="true">▶</span>
                    </button>
                    <div class="video-info">
                      <h3>${escapeHtml(v.title)}</h3>
                      <div class="video-actions">
                        <button type="button" class="video-watch-btn" data-play-video="${escapeHtml(v.id)}" data-video-title="${escapeHtml(v.title)}">Watch Here ▶</button>
                        <a href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">YouTube ↗</a>
                      </div>
                    </div>
                  </article>`
                  )
                  .join('')}
              </div>
            </section>`
          : ''
      }

      ${relatedHtml}
    </div>
  `;
}

function addToCart(id) {
  const prod = PRODUCTS.find((p) => p.id === id);
  if (!prod) return;
  const existing = cart.find((x) => x.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: prod.id,
      name: prod.name,
      category: prod.category,
      image: prod.images[0] || '',
      qty: 1,
    });
  }
  saveCart();
  renderCart();
  showToast(`Added "${prod.name}" to enquiry cart`);
}

function changeQty(id, amount) {
  const item = cart.find((x) => x.id === id);
  if (!item) return;
  item.qty += amount;
  if (item.qty < 1) {
    cart = cart.filter((x) => x.id !== id);
  }
  saveCart();
  renderCart();
}

function renderCart() {
  const totalQty = cart.reduce((sum, x) => sum + x.qty, 0);
  document.getElementById('cartCount').textContent = totalQty;

  const container = document.getElementById('cartItems');
  if (!cart.length) {
    container.innerHTML =
      '<div class="empty">Your enquiry cart is empty. Click + on any product to add it.</div>';
  } else {
    container.innerHTML = cart
      .map(
        (x) => `
        <div class="cart-item">
          <img src="${x.image || ''}" alt="${escapeHtml(x.name)}">
          <div>
            <b>${escapeHtml(x.name)}</b>
            <small>${escapeHtml(x.category)} · Price on request</small>
          </div>
          <div class="qty">
            <button type="button" data-qty-id="${x.id}" data-qty-delta="-1" aria-label="Decrease quantity">−</button>
            <b>${x.qty}</b>
            <button type="button" data-qty-id="${x.id}" data-qty-delta="1" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="remove" data-remove-id="${x.id}">Remove</button>
        </div>
      `
      )
      .join('');
  }

  document.getElementById('cartTotal').textContent = totalQty
    ? `${totalQty} item${totalQty > 1 ? 's' : ''} (On request)`
    : 'On request';
}

function toggleCart(forceState) {
  const panel = document.getElementById('cartPanel');
  const backdrop = document.getElementById('backdrop');
  const isOpen =
    typeof forceState === 'boolean' ? forceState : !panel.classList.contains('show');
  panel.classList.toggle('show', isOpen);
  backdrop.classList.toggle('show', isOpen);
  panel.setAttribute('aria-hidden', String(!isOpen));
}

function orderWhatsApp() {
  if (!cart.length) {
    showToast('Please add at least one product to your enquiry cart.');
    return;
  }
  const lines = cart.map((x, i) => `${i + 1}. ${x.name} × ${x.qty}`);
  const message = encodeURIComponent(
    `Hello Gyan Engineering Sales, I would like a price and availability quote for:\n\n${lines.join('\n')}\n\nPlease share delivery details and payment options.`
  );
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank', 'noopener,noreferrer');
}

function openLightbox(src, alt) {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  img.src = src;
  img.alt = alt;
  lb.classList.add('show');
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('show');
}

function handleHashRoute() {
  const hash = window.location.hash || '';
  if (hash.startsWith('#product/')) {
    const slug = hash.slice('#product/'.length);
    openProductPage(slug, false);
    return;
  }
  const target = hash.replace('#', '') || null;
  showCatalogView(target);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


let selectedCommunityCategory = 'All';
let selectedCommunityProduct = 'All';

function populateCommunityProducts() {
  const select = document.getElementById('communityProductSelect');
  if (!select || typeof COMMUNITY_VIDEOS === 'undefined') return;
  const prodMap = new Map();
  COMMUNITY_VIDEOS.forEach((v) => {
    (v.products || []).forEach((p) => {
      if (!prodMap.has(p.id)) prodMap.set(p.id, p.name);
    });
  });
  const sorted = [...prodMap.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  select.innerHTML =
    '<option value="All">All Products (Product-wise)</option>' +
    sorted.map(([id, name]) => `<option value="${escapeHtml(id)}">${escapeHtml(name)}</option>`).join('');
}

function renderCommunity() {
  if (typeof COMMUNITY_VIDEOS === 'undefined') return;
  const filtersEl = document.getElementById('communityFilters');
  const gridEl = document.getElementById('communityGrid');
  const countEl = document.getElementById('communityCount');
  const searchEl = document.getElementById('communitySearch');
  if (!filtersEl || !gridEl) return;

  const cats = ['All', ...new Set(COMMUNITY_VIDEOS.flatMap((v) => v.categories || []))];
  filtersEl.innerHTML = cats
    .map(
      (c) =>
        `<button type="button" class="filter ${c === selectedCommunityCategory ? 'active' : ''}" data-comm-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
    )
    .join('');

  const q = (searchEl?.value || '').trim().toLowerCase();
  const matched = COMMUNITY_VIDEOS.filter((v) => {
    const catOk =
      selectedCommunityCategory === 'All' || (v.categories || []).includes(selectedCommunityCategory);
    const prodOk =
      selectedCommunityProduct === 'All' ||
      (v.products || []).some((p) => p.id === selectedCommunityProduct);
    const qOk =
      !q ||
      v.title.toLowerCase().includes(q) ||
      (v.products || []).some((p) => p.name.toLowerCase().includes(q)) ||
      (v.categories || []).some((c) => c.toLowerCase().includes(q));
    return catOk && prodOk && qOk;
  });

  if (countEl) {
    countEl.textContent = `Showing ${matched.length} of ${COMMUNITY_VIDEOS.length} video guides`;
  }

  if (!matched.length) {
    gridEl.innerHTML = '<div class="empty">No matching videos found. Try another product or filter.</div>';
    return;
  }

  gridEl.innerHTML = matched
    .map((v) => {
      const prodLinks = (v.products || [])
        .map(
          (p) =>
            `<button type="button" class="video-prod-tag" data-open-product="${escapeHtml(p.id)}">${escapeHtml(p.name)}</button>`
        )
        .join('');
      return `
        <article class="video-card">
          <button type="button" class="video-thumb" data-play-video="${escapeHtml(v.id)}" data-video-title="${escapeHtml(v.title)}" aria-label="Play ${escapeHtml(v.title)}">
            <img src="https://i.ytimg.com/vi/${escapeHtml(v.id)}/hqdefault.jpg" alt="${escapeHtml(v.title)}" loading="lazy">
            <span class="video-play-btn" aria-hidden="true">▶</span>
          </button>
          <div class="video-info">
            <p class="category">${escapeHtml((v.categories || []).join(' · '))}</p>
            <h3>${escapeHtml(v.title)}</h3>
            ${prodLinks ? `<div class="video-prod-tags">${prodLinks}</div>` : ''}
            <div class="video-actions">
              <button type="button" class="video-watch-btn" data-play-video="${escapeHtml(v.id)}" data-video-title="${escapeHtml(v.title)}">Watch Guide ▶</button>
              <a href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">YouTube ↗</a>
            </div>
          </div>
        </article>`;
    })
    .join('');
}

function openVideoModal(videoId, title) {
  const modal = document.getElementById('videoModal');
  const frame = document.getElementById('videoModalFrame');
  const titleEl = document.getElementById('videoModalTitle');
  const ytLink = document.getElementById('videoModalYtLink');
  const fbThumb = document.getElementById('videoFallbackThumb');
  const fbBtn = document.getElementById('videoFallbackBtn');
  const fbMsg = document.getElementById('videoFallbackMsg');
  if (!modal || !frame) return;

  const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
  titleEl.textContent = title || 'Product Video Guide';
  ytLink.href = watchUrl;
  if (fbThumb) fbThumb.src = `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
  if (fbBtn) fbBtn.href = watchUrl;

  if (window.location.protocol === 'file:') {
    if (fbMsg) fbMsg.textContent = 'Local file preview cannot embed YouTube directly. Click below to watch on YouTube:';
    frame.style.display = 'none';
    frame.src = 'about:blank';
  } else {
    if (fbMsg) fbMsg.textContent = 'Loading YouTube player…';
    frame.style.display = 'block';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?rel=0&playsinline=1&autoplay=1&mute=1`;
  }
  modal.classList.add('show');
}

function closeVideoModal() {
  const modal = document.getElementById('videoModal');
  const frame = document.getElementById('videoModalFrame');
  if (modal) modal.classList.remove('show');
  if (frame) frame.src = 'about:blank';
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  populateCommunityProducts();
  renderCommunity();
  renderCart();
  handleHashRoute();

  // Search
  const searchEl = document.getElementById('search');
  searchEl.addEventListener('input', renderProducts);
  document.getElementById('searchClear').addEventListener('click', () => {
    searchEl.value = '';
    renderProducts();
    searchEl.focus();
  });

  // Category filter clicks
  document.getElementById('filters').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter');
    if (!btn) return;
    selectedCategory = btn.dataset.category || 'All';
    renderProducts();
  });

  // Product card clicks & + cart button (works in both grid and related products)
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add-id]');
    if (addBtn) {
      e.stopPropagation();
      addToCart(addBtn.dataset.addId);
      return;
    }

    const card = e.target.closest('.product[data-product-id]');
    if (card) {
      openProductPage(card.dataset.productId, true);
      return;
    }

    // Product detail page interactions
    if (e.target.id === 'backToCatalogBtn') {
      window.location.hash = 'products';
      return;
    }

    const navLink = e.target.closest('[data-nav]');
    if (navLink) {
      if (navLink.dataset.filterCat) {
        selectedCategory = navLink.dataset.filterCat;
        renderProducts();
      }
      return;
    }

    const thumbBtn = e.target.closest('[data-thumb-idx]');
    if (thumbBtn && activeProduct) {
      activeImageIndex = Number(thumbBtn.dataset.thumbIdx);
      renderProductDetail(activeProduct);
      return;
    }

    if (e.target.id === 'galleryPrev' && activeProduct) {
      const len = activeProduct.images.length;
      activeImageIndex = (activeImageIndex - 1 + len) % len;
      renderProductDetail(activeProduct);
      return;
    }

    if (e.target.id === 'galleryNext' && activeProduct) {
      const len = activeProduct.images.length;
      activeImageIndex = (activeImageIndex + 1) % len;
      renderProductDetail(activeProduct);
      return;
    }

    if (e.target.closest('#galleryMain') && !e.target.closest('.gallery-nav') && activeProduct) {
      const img = document.getElementById('mainProductImg');
      if (img) openLightbox(img.src, img.alt);
      return;
    }

    if (e.target.id === 'detailAddCartBtn' && activeProduct) {
      addToCart(activeProduct.id);
      return;
    }

    // Cart item quantity / remove
    const qtyBtn = e.target.closest('[data-qty-id]');
    if (qtyBtn) {
      changeQty(qtyBtn.dataset.qtyId, Number(qtyBtn.dataset.qtyDelta));
      return;
    }

    const removeBtn = e.target.closest('[data-remove-id]');
    if (removeBtn) {
      cart = cart.filter((x) => x.id !== removeBtn.dataset.removeId);
      saveCart();
      renderCart();
      return;
    }
  });

  // Keyboard activation for product cards
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeVideoModal();
      toggleCart(false);
      document.getElementById('mobileNav').classList.remove('show');
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('product')) {
      e.preventDefault();
      openProductPage(e.target.dataset.productId, true);
    }
  });

  // Mobile menu toggle
  const menuBtn = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  menuBtn.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('show');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  mobileNav.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') {
      mobileNav.classList.remove('show');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // Lightbox close
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightbox').addEventListener('click', (e) => {
    if (e.target.id === 'lightbox') closeLightbox();
  });


  // Community filters & search
  const commFilters = document.getElementById('communityFilters');
  if (commFilters) {
    commFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-comm-cat]');
      if (!btn) return;
      selectedCommunityCategory = btn.dataset.commCat || 'All';
      renderCommunity();
    });
  }
  const commSelect = document.getElementById('communityProductSelect');
  if (commSelect) {
    commSelect.addEventListener('change', (e) => {
      selectedCommunityProduct = e.target.value || 'All';
      renderCommunity();
    });
  }
  const commSearch = document.getElementById('communitySearch');
  if (commSearch) {
    commSearch.addEventListener('input', renderCommunity);
  }

  // Video modal triggers & product tag navigation
  document.addEventListener('click', (e) => {
    const playBtn = e.target.closest('[data-play-video]');
    if (playBtn) {
      openVideoModal(playBtn.dataset.playVideo, playBtn.dataset.videoTitle);
      return;
    }
    const openProd = e.target.closest('[data-open-product]');
    if (openProd) {
      openProductPage(openProd.dataset.openProduct, true);
      return;
    }
  });

  const vmClose = document.getElementById('videoModalClose');
  const vm = document.getElementById('videoModal');
  if (vmClose) vmClose.addEventListener('click', closeVideoModal);
  if (vm) {
    vm.addEventListener('click', (e) => {
      if (e.target.id === 'videoModal') closeVideoModal();
    });
  }

  window.addEventListener('hashchange', handleHashRoute);
});
