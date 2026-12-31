(function () {
  const D = window.DukaanData;
  let state = D.loadState();
  let currentScreen = 'login';
  let toastTimer = null;

  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
    }, 2400);
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderScreen(name) {
    currentScreen = name;
    document.querySelectorAll('.screen').forEach((sec) => {
      sec.classList.toggle('is-active', sec.id === `screen-${name}`);
    });

    const nav = document.getElementById('bottom-nav');
    if (name === 'login') {
      nav.hidden = true;
    } else {
      nav.hidden = false;
      nav.querySelectorAll('.nav-item').forEach((btn) => {
        const active = btn.dataset.nav === name;
        btn.classList.toggle('is-active', active);
        if (active) {
          btn.setAttribute('aria-current', 'page');
        } else {
          btn.removeAttribute('aria-current');
        }
      });
    }

    if (name === 'login') renderLogin();
    if (name === 'home') renderHome();
    if (name === 'bill') renderBill();
    if (name === 'udhaar') renderUdhaar();
    if (name === 'history') renderHistory();

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function navigateTo(name) {
    if (!state.session.loggedIn && name !== 'login') {
      renderScreen('login');
      return;
    }
    renderScreen(name);
  }

  function renderLogin() {
    const shopInput = document.getElementById('login-shop-name');
    const phoneInput = document.getElementById('login-owner-phone');
    const errEl = document.getElementById('login-error');
    if (shopInput && !shopInput.value) {
      shopInput.value = state.session.shopName || 'Sharma Kirana Store';
    }
    if (phoneInput && !phoneInput.value) {
      phoneInput.value = state.session.phone || '9876543210';
    }
    if (errEl) errEl.textContent = '';
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    const shopInput = document.getElementById('login-shop-name');
    const phoneInput = document.getElementById('login-owner-phone');
    const errEl = document.getElementById('login-error');

    const shopName = shopInput.value.trim();
    const rawPhone = D.cleanPhone(phoneInput.value);

    if (shopName.length < 2) {
      errEl.textContent = 'Kripya dukaan ka naam likhein.';
      shopInput.focus();
      return;
    }

    if (phoneInput.value.trim() && rawPhone.length !== 10) {
      errEl.textContent = 'Mobile number 10 digit ka hona chahiye (ya khali chhod dein).';
      phoneInput.focus();
      return;
    }

    errEl.textContent = '';
    state.session = {
      ...state.session,
      loggedIn: true,
      shopName,
      phone: rawPhone || state.session.phone || '9876543210'
    };
    D.saveState(state);
    showToast(`${shopName} mein swagat hai!`);
    navigateTo('home');
  }

  function handleDemoQuickLogin() {
    state.session = {
      ...state.session,
      loggedIn: true,
      shopName: state.session.shopName || 'Sharma Kirana Store',
      phone: state.session.phone || '9876543210'
    };
    D.saveState(state);
    showToast('Demo dukaan khul gayi!');
    navigateTo('home');
  }

  function handleLogout() {
    state.session.loggedIn = false;
    D.saveState(state);
    showToast('Aap logout ho gaye hain.');
    renderScreen('login');
  }

  function openBillDoneModal(bill, isNew = true) {
    const dialog = document.getElementById('modal-bill-done');
    if (!dialog || !bill) return;
    const waText = D.buildWhatsAppText(state, bill);
    const waUrl = D.buildWhatsAppUrl(state, bill);

    dialog.innerHTML = `
      <div class="dialog-inner">
        <div class="dialog-head">
          <h2 id="modal-bill-done-title" class="dialog-title">${isNew ? `Bill #${bill.billNo} Save Ho Gaya!` : `Bill #${bill.billNo}`}</h2>
          <button type="button" class="dialog-close" data-close-dialog aria-label="Band karein">&times;</button>
        </div>
        <p class="field-hint" style="margin:0;">
          Grahak: <strong>${escapeHTML(bill.customerName)}</strong> &bull;
          Total: <strong class="num">${D.formatINR(bill.total)}</strong> &bull;
          <span class="badge ${bill.mode === 'udhaar' ? 'badge-udhaar' : 'badge-nakad'}">${bill.mode === 'udhaar' ? 'Udhaar' : 'Nakad'}</span>
        </p>
        <div class="wa-preview-box">${escapeHTML(waText)}</div>
        <a id="modal-wa-link" class="btn btn-whatsapp btn-lg" href="${escapeHTML(waUrl)}" target="_blank" rel="noopener noreferrer">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
          </svg>
          WhatsApp par bhejo
        </a>
        <div class="quick-actions">
          <button type="button" id="modal-copy-wa" class="btn btn-secondary btn-sm">Message Copy</button>
          <button type="button" class="btn btn-soft btn-sm" data-close-dialog>Band Karein</button>
        </div>
      </div>
    `;

    dialog.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });

    const copyBtn = dialog.querySelector('#modal-copy-wa');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(waText);
          showToast('Bill message copy ho gaya!');
        } catch (err) {
          showToast('Copy nahi ho paya — WhatsApp button use karein.');
        }
      });
    }

    if (!dialog.open) dialog.showModal();
  }

  // SCREEN 2: HOME
  function renderHome() {
    const el = document.getElementById('screen-home');
    const today = D.dateISO(0);
    const todaySales = D.getTodaySales(state);
    const todayBills = state.bills
      .filter((b) => b.date === today)
      .slice()
      .sort((a, b) => (b.billNo || 0) - (a.billNo || 0));
    const todayCash = D.getTodayCashSales(state);
    const todayJama = D.getTodayJama(state);
    const totalUdhaar = D.getTotalUdhaar(state);
    const dueCustomerCount = state.customers.filter((c) => D.getCustomerSummary(state, c.id).balance > 0).length;

    const recentRows = todayBills.length
      ? todayBills
          .slice(0, 5)
          .map(
            (b) => `
          <button type="button" class="row-card" data-open-bill="${escapeHTML(b.id)}" style="width:100%;text-align:left;cursor:pointer;font-family:inherit;">
            <div class="row-main">
              <p class="row-title">${escapeHTML(b.customerName)}</p>
              <p class="row-meta">
                <span class="num">Bill #${b.billNo}</span>
                <span>&bull;</span>
                <span>${escapeHTML(b.time || '')}</span>
                <span>&bull;</span>
                <span class="badge ${b.mode === 'udhaar' ? 'badge-udhaar' : 'badge-nakad'}">${b.mode === 'udhaar' ? 'Udhaar' : 'Nakad'}</span>
              </p>
            </div>
            <div class="row-right">
              <div class="amount-lg num">${D.formatINR(b.total)}</div>
              <div class="row-meta" style="justify-content:flex-end;">${b.items.length} item</div>
            </div>
          </button>`
          )
          .join('')
      : `<div class="empty-state">Aaj abhi koi bill nahi bana hai. Upar <strong>Naya Bill Banao</strong> dabakar shuru karein!</div>`;

    el.innerHTML = `
      <header class="topbar">
        <div class="topbar-title-wrap">
          <p class="topbar-kicker">Dukaan OS &bull; Demo</p>
          <h1 class="topbar-title">${escapeHTML(state.session.shopName)}</h1>
        </div>
        <button id="btn-logout" type="button" class="icon-btn" aria-label="Logout karein">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Logout
        </button>
      </header>
      <main class="screen-content">
        <div class="kpi-grid" aria-label="Aaj ka hisaab">
          <div class="kpi-card is-sales">
            <span class="kpi-label">Aaj ki bikri</span>
            <span id="home-today-sales" class="kpi-value num">${D.formatINR(todaySales)}</span>
            <span class="kpi-sub">${todayBills.length} bill &bull; Nakad ${D.formatINR(todayCash)}</span>
          </div>
          <button type="button" id="home-udhaar-card" class="kpi-card is-udhaar" style="text-align:left;cursor:pointer;font-family:inherit;">
            <span class="kpi-label">Kul udhaar</span>
            <span id="home-total-udhaar" class="kpi-value num">${D.formatINR(totalUdhaar)}</span>
            <span class="kpi-sub">${dueCustomerCount} grahak baaki &rarr;</span>
          </button>
        </div>

        <button id="home-new-bill-btn" type="button" class="btn btn-primary btn-lg">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Naya Bill
        </button>

        <div class="quick-actions">
          <button id="home-go-udhaar" type="button" class="btn btn-udhaar">
            Udhaar Dekho
          </button>
          <button id="home-go-history" type="button" class="btn btn-secondary">
            Grahak History
          </button>
        </div>

        ${
          todayJama > 0
            ? `<div class="card" style="padding:12px 16px;background:var(--paid-soft);border-color:var(--paid-border);display:flex;align-items:center;justify-content:space-between;">
                <span style="font-size:13.5px;font-weight:700;color:var(--paid);">Aaj udhaar jama mila</span>
                <strong class="num" style="font-size:17px;color:var(--paid);">${D.formatINR(todayJama)}</strong>
              </div>`
            : ''
        }

        <section aria-label="Aaj ke bills">
          <div class="section-head">
            <h2>Aaj ke Bills</h2>
            <button id="home-see-all-history" type="button" class="text-link">Sab dekho &rarr;</button>
          </div>
          <div class="list-stack">${recentRows}</div>
        </section>
      </main>
    `;

    el.querySelector('#btn-logout').addEventListener('click', handleLogout);
    el.querySelector('#home-new-bill-btn').addEventListener('click', () => navigateTo('bill'));
    el.querySelector('#home-udhaar-card').addEventListener('click', () => navigateTo('udhaar'));
    el.querySelector('#home-go-udhaar').addEventListener('click', () => navigateTo('udhaar'));
    el.querySelector('#home-go-history').addEventListener('click', () => navigateTo('history'));
    el.querySelector('#home-see-all-history').addEventListener('click', () => navigateTo('history'));
    el.querySelectorAll('[data-open-bill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bill = state.bills.find((b) => b.id === btn.dataset.openBill);
        if (bill) openBillDoneModal(bill, false);
      });
    });
  }

  // Draft state for Screen 3 (Naya Bill)
  let billDraft = {
    customerId: '',
    mode: 'nakad',
    items: []
  };

  function getBillDraftTotal() {
    return Number(
      billDraft.items
        .reduce((sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0), 0)
        .toFixed(2)
    );
  }

  function addItemToDraft(item) {
    const cleanName = String(item.name || '').trim();
    const qty = Math.max(0.25, Number(item.qty) || 1);
    const rate = Math.max(0, Number(item.rate) || 0);
    if (!cleanName || rate <= 0) return false;

    const existing = billDraft.items.find(
      (x) => x.name.toLowerCase() === cleanName.toLowerCase() && Number(x.rate) === rate
    );
    if (existing) {
      existing.qty = Number((Number(existing.qty) + qty).toFixed(2));
    } else {
      billDraft.items.push({
        id: 'line_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        name: cleanName,
        unit: item.unit || '',
        qty,
        rate
      });
    }
    return true;
  }

  function openAddCustomerModal(onCreated) {
    const dialog = document.getElementById('modal-customer');
    if (!dialog) return;

    dialog.innerHTML = `
      <div class="dialog-inner">
        <div class="dialog-head">
          <h2 id="modal-customer-title" class="dialog-title">Naya Grahak Jodo</h2>
          <button type="button" class="dialog-close" data-close-dialog aria-label="Band karein">&times;</button>
        </div>
        <form id="add-customer-form" class="form-stack" novalidate>
          <div class="field">
            <label class="field-label" for="new-cust-name">Grahak ka naam</label>
            <input id="new-cust-name" type="text" class="field-input" placeholder="Jaise: Vikram Singh" maxlength="40" required>
          </div>
          <div class="field">
            <label class="field-label" for="new-cust-phone">Mobile number (WhatsApp ke liye)</label>
            <input id="new-cust-phone" type="tel" inputmode="numeric" class="field-input num" placeholder="10 digit number (optional)" maxlength="10">
          </div>
          <p id="new-cust-error" class="field-error" role="alert"></p>
          <button type="submit" class="btn btn-primary btn-lg">Grahak Save Karein</button>
        </form>
      </div>
    `;

    dialog.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });

    dialog.querySelector('#add-customer-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = dialog.querySelector('#new-cust-name');
      const phoneInput = dialog.querySelector('#new-cust-phone');
      const errEl = dialog.querySelector('#new-cust-error');

      const name = nameInput.value.trim();
      const phoneRaw = phoneInput.value.trim();
      const phone = D.cleanPhone(phoneRaw);

      if (name.length < 2) {
        errEl.textContent = 'Kripya grahak ka sahi naam likhein.';
        nameInput.focus();
        return;
      }
      if (phoneRaw && phone.length !== 10) {
        errEl.textContent = 'Mobile number 10 digit ka hona chahiye (ya khali chhod dein).';
        phoneInput.focus();
        return;
      }

      const newCust = {
        id: 'c_' + Date.now(),
        name,
        phone,
        createdAt: D.dateISO(0)
      };
      state.customers.push(newCust);
      D.saveState(state);
      dialog.close();
      showToast(`${name} add ho gaye!`);
      if (typeof onCreated === 'function') onCreated(newCust);
    });

    if (!dialog.open) dialog.showModal();
  }

  // SCREEN 3: NAYA BILL
  function renderBill() {
    const el = document.getElementById('screen-bill');
    const customerOptions = state.customers
      .map((c) => {
        const bal = D.getCustomerSummary(state, c.id).balance;
        const label = bal > 0 ? `${c.name} (Baaki ${D.formatINR(bal)})` : c.name;
        return `<option value="${escapeHTML(c.id)}" ${billDraft.customerId === c.id ? 'selected' : ''}>${escapeHTML(label)}</option>`;
      })
      .join('');

    const catalogDatalist = state.items
      .map((item) => `<option value="${escapeHTML(item.name)}"></option>`)
      .join('');

    const quickChips = state.items
      .slice(0, 8)
      .map(
        (item) =>
          `<button type="button" class="chip-btn" data-quick-item="${escapeHTML(item.id)}">+ ${escapeHTML(item.name)} (${D.formatINR(item.rate)})</button>`
      )
      .join('');

    const cartRows = billDraft.items.length
      ? billDraft.items
          .map((item) => {
            const lineTotal = Number(((Number(item.qty) || 0) * (Number(item.rate) || 0)).toFixed(2));
            return `
            <div class="cart-item" data-line-id="${escapeHTML(item.id)}">
              <div class="cart-item-top">
                <span class="cart-item-name">${escapeHTML(item.name)}${item.unit ? ` <span style="font-weight:500;color:var(--text-muted);font-size:12.5px;">(${escapeHTML(item.unit)})</span>` : ''}</span>
                <button type="button" class="cart-remove-btn" data-remove-line="${escapeHTML(item.id)}" aria-label="${escapeHTML(item.name)} hatayein">&times;</button>
              </div>
              <div class="cart-controls">
                <div class="qty-stepper" aria-label="Matra">
                  <button type="button" class="qty-btn" data-qty-dec="${escapeHTML(item.id)}" aria-label="Matra kam karein">&minus;</button>
                  <input type="number" class="qty-input num" min="0.25" step="0.25" value="${item.qty}" data-qty-input="${escapeHTML(item.id)}" aria-label="${escapeHTML(item.name)} matra">
                  <button type="button" class="qty-btn" data-qty-inc="${escapeHTML(item.id)}" aria-label="Matra badhayein">+</button>
                </div>
                <label class="rate-edit">
                  <span>&#8377;</span>
                  <input type="number" class="num" min="1" step="0.5" value="${item.rate}" data-rate-input="${escapeHTML(item.id)}" aria-label="${escapeHTML(item.name)} rate">
                </label>
                <span class="line-total num" data-line-total="${escapeHTML(item.id)}">${D.formatINR(lineTotal)}</span>
              </div>
            </div>`;
          })
          .join('')
      : `<div class="empty-state">Abhi koi item nahi joda hai. Upar se item chunein ya naam likhkar jodein.</div>`;

    const grandTotal = getBillDraftTotal();

    el.innerHTML = `
      <header class="topbar">
        <div class="topbar-title-wrap">
          <p class="topbar-kicker">Bill #${state.nextBillNumber}</p>
          <h1 class="topbar-title">Naya Bill</h1>
        </div>
        <button id="bill-clear-btn" type="button" class="icon-btn" ${billDraft.items.length ? '' : 'disabled style="opacity:0.45;"'}>Saaf</button>
      </header>
      <main class="screen-content">
        <div class="card form-stack">
          <div class="field">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <label class="field-label" for="bill-customer-select">Grahak</label>
              <button type="button" id="bill-add-customer-btn" class="text-link">+ Naya Grahak</button>
            </div>
            <select id="bill-customer-select" class="field-select">
              <option value="" ${billDraft.customerId === '' ? 'selected' : ''}>Nakad Grahak (Aam bikri)</option>
              ${customerOptions}
            </select>
          </div>

          <div class="field">
            <span class="field-label">Payment ka tarika</span>
            <div class="segmented" role="group" aria-label="Payment ka tarika">
              <button type="button" class="seg-btn is-nakad ${billDraft.mode === 'nakad' ? 'is-active' : ''}" data-bill-mode="nakad">Nakad (Paid)</button>
              <button type="button" class="seg-btn is-udhaar ${billDraft.mode === 'udhaar' ? 'is-active' : ''}" data-bill-mode="udhaar">Udhaar (Baaki)</button>
            </div>
          </div>
        </div>

        <div class="card form-stack">
          <h2 class="card-title" style="margin-bottom:0;">Jaldi Item Jodo</h2>
          <div class="chip-wrap">${quickChips}</div>

          <form id="bill-add-item-form" class="form-stack" style="margin-top:4px;padding-top:14px;border-top:1px solid var(--border);" novalidate>
            <div class="field">
              <label class="field-label" for="item-name-input">Item ka naam</label>
              <input id="item-name-input" type="text" list="kirana-items-list" class="field-input" placeholder="Jaise: Aata, Cheeni, Tel" autocomplete="off">
              <datalist id="kirana-items-list">${catalogDatalist}</datalist>
            </div>
            <div class="form-row-2">
              <div class="field">
                <label class="field-label" for="item-qty-input">Matra</label>
                <input id="item-qty-input" type="number" inputmode="decimal" min="0.25" step="0.25" value="1" class="field-input num">
              </div>
              <div class="field">
                <label class="field-label" for="item-rate-input">Rate (&#8377;)</label>
                <input id="item-rate-input" type="number" inputmode="decimal" min="1" step="0.5" placeholder="Jaise: 50" class="field-input num">
              </div>
            </div>
            <p id="bill-item-error" class="field-error" role="alert"></p>
            <button type="submit" id="btn-add-item" class="btn btn-secondary">+ Item Jodo</button>
          </form>
        </div>

        <section aria-label="Bill ke items">
          <div class="section-head">
            <h2>Bill ke Items (${billDraft.items.length})</h2>
          </div>
          <div class="list-stack">${cartRows}</div>
        </section>

        <div class="total-box" aria-live="polite">
          <span class="total-label">Kul Total</span>
          <span id="bill-grand-total" class="total-amount num">${D.formatINR(grandTotal)}</span>
        </div>

        <p id="bill-submit-error" class="field-error" role="alert" style="text-align:center;"></p>

        <div class="form-stack">
          <button id="btn-save-whatsapp" type="button" class="btn btn-whatsapp btn-lg">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
            WhatsApp par bhejo
          </button>
          <button id="btn-save-bill" type="button" class="btn btn-primary btn-lg">
            Sirf Bill Save Karo
          </button>
        </div>
      </main>
    `;

    // Helpers for live update without full re-render while typing
    function refreshTotalsOnly() {
      billDraft.items.forEach((item) => {
        const lineEl = el.querySelector(`[data-line-total="${item.id}"]`);
        if (lineEl) {
          lineEl.textContent = D.formatINR((Number(item.qty) || 0) * (Number(item.rate) || 0));
        }
      });
      const grandEl = el.querySelector('#bill-grand-total');
      if (grandEl) grandEl.textContent = D.formatINR(getBillDraftTotal());
    }

    function saveCurrentBill(openWhatsAppModal) {
      const errEl = el.querySelector('#bill-submit-error');
      errEl.textContent = '';

      if (!billDraft.items.length) {
        errEl.textContent = 'Pehle kam se kam 1 item jodein.';
        return;
      }

      const invalidLine = billDraft.items.find((x) => (Number(x.qty) || 0) <= 0 || (Number(x.rate) || 0) <= 0);
      if (invalidLine) {
        errEl.textContent = 'Har item ki matra aur rate 0 se zyada hona chahiye.';
        return;
      }

      if (billDraft.mode === 'udhaar' && !billDraft.customerId) {
        errEl.textContent = 'Udhaar bill ke liye upar se grahak ka naam chunein.';
        el.querySelector('#bill-customer-select').focus();
        return;
      }

      const customer = billDraft.customerId
        ? state.customers.find((c) => c.id === billDraft.customerId)
        : null;

      const total = getBillDraftTotal();
      const newBill = {
        id: 'b_' + Date.now(),
        billNo: state.nextBillNumber,
        customerId: customer ? customer.id : null,
        customerName: customer ? customer.name : 'Nakad Grahak',
        mode: billDraft.mode,
        date: D.dateISO(0),
        time: D.nowTimeLabel(),
        items: billDraft.items.map((x) => ({
          name: x.name,
          unit: x.unit || '',
          qty: Number(x.qty),
          rate: Number(x.rate)
        })),
        total
      };

      state.bills.push(newBill);
      state.nextBillNumber += 1;
      D.saveState(state);

      // Reset draft after saving
      billDraft = { customerId: '', mode: 'nakad', items: [] };
      showToast(`Bill #${newBill.billNo} save ho gaya!`);

      if (openWhatsAppModal) {
        renderBill();
        openBillDoneModal(newBill, true);
      } else {
        navigateTo('home');
      }
    }

    // Bind events
    el.querySelector('#bill-customer-select').addEventListener('change', (e) => {
      billDraft.customerId = e.target.value;
    });

    el.querySelector('#bill-add-customer-btn').addEventListener('click', () => {
      openAddCustomerModal((newCust) => {
        billDraft.customerId = newCust.id;
        renderBill();
      });
    });

    el.querySelectorAll('[data-bill-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        billDraft.mode = btn.dataset.billMode;
        el.querySelectorAll('[data-bill-mode]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.billMode === billDraft.mode);
        });
        const submitErr = el.querySelector('#bill-submit-error');
        if (submitErr) submitErr.textContent = '';
      });
    });

    el.querySelector('#bill-clear-btn').addEventListener('click', () => {
      billDraft.items = [];
      renderBill();
      showToast('Bill saaf kar diya.');
    });

    el.querySelectorAll('[data-quick-item]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const found = state.items.find((i) => i.id === chip.dataset.quickItem);
        if (found) {
          addItemToDraft({ name: found.name, unit: found.unit, qty: 1, rate: found.rate });
          renderBill();
          showToast(`${found.name} jud gaya!`);
        }
      });
    });

    // Auto-fill rate when user selects a known item name
    const nameInput = el.querySelector('#item-name-input');
    const rateInput = el.querySelector('#item-rate-input');
    nameInput.addEventListener('input', () => {
      const match = state.items.find((i) => i.name.toLowerCase() === nameInput.value.trim().toLowerCase());
      if (match) rateInput.value = match.rate;
    });

    el.querySelector('#bill-add-item-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const qtyInput = el.querySelector('#item-qty-input');
      const errEl = el.querySelector('#bill-item-error');
      const itemName = nameInput.value.trim();
      const qty = Number(qtyInput.value);
      const rate = Number(rateInput.value);

      if (!itemName) {
        errEl.textContent = 'Item ka naam likhein.';
        nameInput.focus();
        return;
      }
      if (!qty || qty <= 0) {
        errEl.textContent = 'Sahi matra likhein (0 se zyada).';
        qtyInput.focus();
        return;
      }
      if (!rate || rate <= 0) {
        errEl.textContent = 'Sahi rate (₹) likhein.';
        rateInput.focus();
        return;
      }

      const catalogMatch = state.items.find((i) => i.name.toLowerCase() === itemName.toLowerCase());
      addItemToDraft({
        name: itemName,
        unit: catalogMatch ? catalogMatch.unit : '',
        qty,
        rate
      });
      renderBill();
    });

    el.querySelectorAll('[data-remove-line]').forEach((btn) => {
      btn.addEventListener('click', () => {
        billDraft.items = billDraft.items.filter((x) => x.id !== btn.dataset.removeLine);
        renderBill();
      });
    });

    el.querySelectorAll('[data-qty-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const line = billDraft.items.find((x) => x.id === btn.dataset.qtyDec);
        if (!line) return;
        line.qty = Math.max(0.25, Number((Number(line.qty) - 1).toFixed(2)));
        const input = el.querySelector(`[data-qty-input="${line.id}"]`);
        if (input) input.value = line.qty;
        refreshTotalsOnly();
      });
    });

    el.querySelectorAll('[data-qty-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const line = billDraft.items.find((x) => x.id === btn.dataset.qtyInc);
        if (!line) return;
        line.qty = Number((Number(line.qty) + 1).toFixed(2));
        const input = el.querySelector(`[data-qty-input="${line.id}"]`);
        if (input) input.value = line.qty;
        refreshTotalsOnly();
      });
    });

    el.querySelectorAll('[data-qty-input]').forEach((input) => {
      input.addEventListener('input', () => {
        const line = billDraft.items.find((x) => x.id === input.dataset.qtyInput);
        if (!line) return;
        line.qty = Math.max(0, Number(input.value) || 0);
        refreshTotalsOnly();
      });
    });

    el.querySelectorAll('[data-rate-input]').forEach((input) => {
      input.addEventListener('input', () => {
        const line = billDraft.items.find((x) => x.id === input.dataset.rateInput);
        if (!line) return;
        line.rate = Math.max(0, Number(input.value) || 0);
        refreshTotalsOnly();
      });
    });

    el.querySelector('#btn-save-bill').addEventListener('click', () => saveCurrentBill(false));
    el.querySelector('#btn-save-whatsapp').addEventListener('click', () => saveCurrentBill(true));
  }

  let udhaarSearch = '';
  let udhaarFilter = 'due'; // 'due' | 'all'
  let selectedHistoryCustomerId = 'all';
  let historyFilter = 'all'; // 'all' | 'bill' | 'payment'

  function openPaymentModal(customer) {
    const dialog = document.getElementById('modal-payment');
    if (!dialog || !customer) return;
    const summary = D.getCustomerSummary(state, customer.id);

    dialog.innerHTML = `
      <div class="dialog-inner">
        <div class="dialog-head">
          <h2 id="modal-payment-title" class="dialog-title">Paisa Mila Entry</h2>
          <button type="button" class="dialog-close" data-close-dialog aria-label="Band karein">&times;</button>
        </div>
        <div class="card" style="padding:12px 14px;background:var(--udhaar-soft);border-color:var(--udhaar-border);display:flex;align-items:center;justify-content:space-between;">
          <div>
            <div style="font-size:15px;font-weight:800;color:var(--text);">${escapeHTML(customer.name)}</div>
            <div style="font-size:12.5px;color:var(--text-muted);">Abhi baaki rakam</div>
          </div>
          <strong class="num" style="font-size:22px;color:var(--udhaar);">${D.formatINR(summary.balance)}</strong>
        </div>
        <form id="payment-entry-form" class="form-stack" novalidate>
          <div class="field">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <label class="field-label" for="pay-amount-input">Kitna paisa mila (&#8377;)</label>
              ${
                summary.balance > 0
                  ? `<button type="button" id="btn-fill-full-due" class="text-link">Poora (${D.formatINR(summary.balance)})</button>`
                  : ''
              }
            </div>
            <input id="pay-amount-input" type="number" inputmode="decimal" min="1" step="1" class="field-input num" placeholder="Jaise: 200" required>
          </div>
          <div class="field">
            <label class="field-label" for="pay-note-input">Tarika / Note (optional)</label>
            <input id="pay-note-input" type="text" class="field-input" placeholder="Jaise: Nakad jama ya UPI" maxlength="50">
          </div>
          <p id="pay-error" class="field-error" role="alert"></p>
          <button type="submit" class="btn btn-primary btn-lg">Jama Entry Save Karein</button>
        </form>
      </div>
    `;

    dialog.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });

    const amountInput = dialog.querySelector('#pay-amount-input');
    const fillFullBtn = dialog.querySelector('#btn-fill-full-due');
    if (fillFullBtn) {
      fillFullBtn.addEventListener('click', () => {
        amountInput.value = summary.balance;
      });
    }

    dialog.querySelector('#payment-entry-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const noteInput = dialog.querySelector('#pay-note-input');
      const errEl = dialog.querySelector('#pay-error');
      const amount = Number(amountInput.value);

      if (!amount || amount <= 0) {
        errEl.textContent = 'Kripya 0 se zyada rakam likhein.';
        amountInput.focus();
        return;
      }
      if (amount > summary.balance) {
        errEl.textContent = `Rakam baaki (${D.formatINR(summary.balance)}) se zyada nahi ho sakti.`;
        amountInput.focus();
        return;
      }

      const entry = {
        id: 'p_' + Date.now(),
        customerId: customer.id,
        customerName: customer.name,
        amount: Number(amount.toFixed(2)),
        date: D.dateISO(0),
        time: D.nowTimeLabel(),
        note: noteInput.value.trim() || 'Nakad jama'
      };
      state.payments.push(entry);
      D.saveState(state);
      dialog.close();
      showToast(`${customer.name} se ${D.formatINR(entry.amount)} jama hua!`);
      if (currentScreen === 'history') {
        renderHistory();
      } else {
        renderUdhaar();
      }
    });

    if (!dialog.open) dialog.showModal();
  }

  // SCREEN 4: UDHAAR
  function renderUdhaar() {
    const el = document.getElementById('screen-udhaar');
    const totalUdhaar = D.getTotalUdhaar(state);
    const enriched = state.customers
      .map((c) => ({ ...c, summary: D.getCustomerSummary(state, c.id) }))
      .sort((a, b) => b.summary.balance - a.summary.balance);

    const dueCount = enriched.filter((c) => c.summary.balance > 0).length;

    const query = udhaarSearch.trim().toLowerCase();
    const visible = enriched.filter((c) => {
      const matchesFilter = udhaarFilter === 'all' ? true : c.summary.balance > 0;
      const matchesQuery = !query || c.name.toLowerCase().includes(query) || (c.phone || '').includes(query);
      return matchesFilter && matchesQuery;
    });

    const cardsHTML = visible.length
      ? visible
          .map((c) => {
            const hasDue = c.summary.balance > 0;
            return `
            <div class="udhaar-card" data-cust-card="${escapeHTML(c.id)}">
              <div class="udhaar-card-top">
                <div class="row-main">
                  <p class="row-title">${escapeHTML(c.name)}</p>
                  <p class="row-meta">${c.phone ? escapeHTML(c.phone) : 'Mobile number nahi hai'}</p>
                </div>
                <div class="row-right">
                  <div class="amount-lg num ${hasDue ? 'amount-udhaar' : 'amount-paid'}">${hasDue ? D.formatINR(c.summary.balance) : '₹0'}</div>
                  <div class="row-meta" style="justify-content:flex-end;">
                    <span class="badge ${hasDue ? 'badge-udhaar' : 'badge-nakad'}">${hasDue ? 'Baaki hai' : 'Hisaab saaf'}</span>
                  </div>
                </div>
              </div>
              <div class="udhaar-actions">
                <button type="button" class="btn btn-primary btn-sm" style="width:100%;${hasDue ? '' : 'opacity:0.45;'}" data-pay-cust="${escapeHTML(c.id)}" ${hasDue ? '' : 'disabled'}>
                  Paisa Mila
                </button>
                <button type="button" class="btn btn-soft btn-sm" style="width:100%;" data-history-cust="${escapeHTML(c.id)}">
                  History Dekho
                </button>
              </div>
            </div>`;
          })
          .join('')
      : `<div class="empty-state">${
          udhaarFilter === 'due' && !query
            ? 'Badhiya! Abhi kisi bhi grahak par koi udhaar baaki nahi hai.'
            : 'Koi grahak nahi mila.'
        }</div>`;

    el.innerHTML = `
      <header class="topbar">
        <div class="topbar-title-wrap">
          <p class="topbar-kicker">${dueCount} grahak baaki</p>
          <h1 class="topbar-title">Udhaar Khata</h1>
        </div>
        <button id="udhaar-add-cust-btn" type="button" class="icon-btn">+ Grahak</button>
      </header>
      <main class="screen-content">
        <div class="udhaar-banner">
          <div>
            <p class="udhaar-banner-label">Kul Baaki Udhaar</p>
            <p id="udhaar-total-banner" class="udhaar-banner-val num">${D.formatINR(totalUdhaar)}</p>
          </div>
          <span style="font-size:28px;" aria-hidden="true">📒</span>
        </div>

        <div class="field">
          <label class="sr-only" for="udhaar-search-input">Grahak khojein</label>
          <input id="udhaar-search-input" type="search" class="field-input" placeholder="Grahak ka naam ya mobile khojein..." value="${escapeHTML(udhaarSearch)}">
        </div>

        <div class="segmented" role="group" aria-label="Udhaar filter">
          <button type="button" class="seg-btn ${udhaarFilter === 'due' ? 'is-active' : ''}" data-udhaar-filter="due">Sirf Baaki (${dueCount})</button>
          <button type="button" class="seg-btn ${udhaarFilter === 'all' ? 'is-active' : ''}" data-udhaar-filter="all">Sab Grahak (${enriched.length})</button>
        </div>

        <div class="list-stack">${cardsHTML}</div>
      </main>
    `;

    el.querySelector('#udhaar-add-cust-btn').addEventListener('click', () => {
      openAddCustomerModal(() => renderUdhaar());
    });

    const searchInput = el.querySelector('#udhaar-search-input');
    searchInput.addEventListener('input', () => {
      udhaarSearch = searchInput.value;
      const pos = searchInput.selectionStart;
      renderUdhaar();
      const ref = document.getElementById('udhaar-search-input');
      if (ref) {
        ref.focus();
        if (typeof pos === 'number') ref.setSelectionRange(pos, pos);
      }
    });

    el.querySelectorAll('[data-udhaar-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        udhaarFilter = btn.dataset.udhaarFilter;
        renderUdhaar();
      });
    });

    el.querySelectorAll('[data-pay-cust]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cust = state.customers.find((c) => c.id === btn.dataset.payCust);
        if (cust) openPaymentModal(cust);
      });
    });

    el.querySelectorAll('[data-history-cust]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedHistoryCustomerId = btn.dataset.historyCust;
        historyFilter = 'all';
        navigateTo('history');
      });
    });
  }

  // SCREEN 5: GRAHAK KI HISTORY
  function renderHistory() {
    const el = document.getElementById('screen-history');
    const selectedCust =
      selectedHistoryCustomerId !== 'all'
        ? state.customers.find((c) => c.id === selectedHistoryCustomerId) || null
        : null;

    if (selectedHistoryCustomerId !== 'all' && !selectedCust) {
      selectedHistoryCustomerId = 'all';
    }

    const customerOptions = state.customers
      .map((c) => `<option value="${escapeHTML(c.id)}" ${selectedHistoryCustomerId === c.id ? 'selected' : ''}>${escapeHTML(c.name)}</option>`)
      .join('');

    let totalBought = 0;
    let totalPaid = 0;
    let totalDue = 0;

    if (selectedCust) {
      const s = D.getCustomerSummary(state, selectedCust.id);
      totalBought = s.totalBought;
      totalPaid = s.totalPaid;
      totalDue = s.balance;
    } else {
      totalBought = state.bills.reduce((sum, b) => sum + (Number(b.total) || 0), 0);
      totalPaid = state.payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
      totalDue = D.getTotalUdhaar(state);
    }

    const bills = selectedCust
      ? state.bills.filter((b) => b.customerId === selectedCust.id)
      : state.bills.slice();
    const payments = selectedCust
      ? state.payments.filter((p) => p.customerId === selectedCust.id)
      : state.payments.slice();

    const entries = [];
    if (historyFilter === 'all' || historyFilter === 'bill') {
      bills.forEach((b) => {
        entries.push({
          kind: 'bill',
          date: b.date || '',
          sortOrder: Number(b.billNo) || 0,
          data: b
        });
      });
    }
    if (historyFilter === 'all' || historyFilter === 'payment') {
      payments.forEach((p) => {
        entries.push({
          kind: 'payment',
          date: p.date || '',
          sortOrder: Number(String(p.id).replace(/\D/g, '')) || 0,
          data: p
        });
      });
    }

    entries.sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.sortOrder - a.sortOrder;
    });

    const timelineHTML = entries.length
      ? entries
          .map((entry) => {
            if (entry.kind === 'bill') {
              const b = entry.data;
              return `
              <button type="button" class="row-card" data-open-bill="${escapeHTML(b.id)}" style="width:100%;text-align:left;cursor:pointer;font-family:inherit;">
                <div class="row-main">
                  <p class="row-title">${escapeHTML(b.customerName)} <span style="font-weight:600;color:var(--text-muted);font-size:12.5px;">(#${b.billNo})</span></p>
                  <p class="row-meta">
                    <span>${escapeHTML(D.formatDateLabel(b.date))}</span>
                    ${b.time ? `<span>&bull; ${escapeHTML(b.time)}</span>` : ''}
                    <span class="badge ${b.mode === 'udhaar' ? 'badge-udhaar' : 'badge-nakad'}">${b.mode === 'udhaar' ? 'Udhaar' : 'Nakad'}</span>
                  </p>
                </div>
                <div class="row-right">
                  <div class="amount-lg num">${D.formatINR(b.total)}</div>
                  <div class="row-meta" style="justify-content:flex-end;">${b.items.length} item</div>
                </div>
              </button>`;
            }
            const p = entry.data;
            return `
            <div class="row-card" style="background:var(--paid-soft);border-color:var(--paid-border);">
              <div class="row-main">
                <p class="row-title">${escapeHTML(p.customerName)}</p>
                <p class="row-meta">
                  <span>${escapeHTML(D.formatDateLabel(p.date))}</span>
                  ${p.time ? `<span>&bull; ${escapeHTML(p.time)}</span>` : ''}
                  <span class="badge badge-nakad">Jama</span>
                </p>
                ${p.note ? `<p class="row-meta" style="margin-top:2px;">${escapeHTML(p.note)}</p>` : ''}
              </div>
              <div class="row-right">
                <div class="amount-lg num amount-paid">+${D.formatINR(p.amount)}</div>
                <div class="row-meta" style="justify-content:flex-end;color:var(--paid);">Paisa mila</div>
              </div>
            </div>`;
          })
          .join('')
      : `<div class="empty-state">Is filter mein abhi koi entry nahi hai.</div>`;

    el.innerHTML = `
      <header class="topbar">
        <div class="topbar-title-wrap">
          <p class="topbar-kicker">${selectedCust ? 'Chune hue grahak' : 'Sabhi records'}</p>
          <h1 class="topbar-title">Grahak History</h1>
        </div>
        <button id="btn-reset-demo" type="button" class="icon-btn">Reset Demo</button>
      </header>
      <main class="screen-content">
        <div class="card form-stack">
          <div class="field">
            <label class="field-label" for="history-customer-select">Grahak chunein</label>
            <select id="history-customer-select" class="field-select">
              <option value="all" ${selectedHistoryCustomerId === 'all' ? 'selected' : ''}>Sab Grahak (${state.customers.length})</option>
              ${customerOptions}
            </select>
          </div>

          <div class="stats-3" aria-label="Hisaab ka summary">
            <div class="stat-tile">
              <div class="stat-tile-label">Kul Kharidi</div>
              <div class="stat-tile-val num">${D.formatINR(totalBought)}</div>
            </div>
            <div class="stat-tile">
              <div class="stat-tile-label">Udhaar Jama</div>
              <div class="stat-tile-val num" style="color:var(--paid);">${D.formatINR(totalPaid)}</div>
            </div>
            <div class="stat-tile ${totalDue > 0 ? 'is-due' : ''}">
              <div class="stat-tile-label">Abhi Baaki</div>
              <div class="stat-tile-val num">${D.formatINR(totalDue)}</div>
            </div>
          </div>

          ${
            selectedCust && totalDue > 0
              ? `<button id="history-pay-btn" type="button" class="btn btn-primary">Paisa Mila Entry (${escapeHTML(selectedCust.name)})</button>`
              : ''
          }
        </div>

        <div class="segmented cols-3" role="group" aria-label="History filter">
          <button type="button" class="seg-btn ${historyFilter === 'all' ? 'is-active' : ''}" data-history-filter="all">Sab</button>
          <button type="button" class="seg-btn ${historyFilter === 'bill' ? 'is-active' : ''}" data-history-filter="bill">Bills (${bills.length})</button>
          <button type="button" class="seg-btn ${historyFilter === 'payment' ? 'is-active' : ''}" data-history-filter="payment">Jama (${payments.length})</button>
        </div>

        <section aria-label="Len-den ki list">
          <div class="section-head">
            <h2>Purana Record (${entries.length})</h2>
          </div>
          <div class="list-stack">${timelineHTML}</div>
        </section>

        <p class="helper-note">Kisi bhi bill par tap karke uska WhatsApp message dubara bhej sakte hain.</p>
      </main>
    `;

    el.querySelector('#history-customer-select').addEventListener('change', (e) => {
      selectedHistoryCustomerId = e.target.value;
      renderHistory();
    });

    el.querySelectorAll('[data-history-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        historyFilter = btn.dataset.historyFilter;
        renderHistory();
      });
    });

    const payBtn = el.querySelector('#history-pay-btn');
    if (payBtn && selectedCust) {
      payBtn.addEventListener('click', () => {
        openPaymentModal(selectedCust);
      });
    }

    el.querySelectorAll('[data-open-bill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bill = state.bills.find((b) => b.id === btn.dataset.openBill);
        if (bill) openBillDoneModal(bill, false);
      });
    });

    el.querySelector('#btn-reset-demo').addEventListener('click', () => {
      if (confirm('Kya aap saara data hata kar shuruwala nakli sample data wapas laana chahte hain?')) {
        state = D.resetState(true);
        billDraft = { customerId: '', mode: 'nakad', items: [] };
        selectedHistoryCustomerId = 'all';
        historyFilter = 'all';
        showToast('Demo sample data wapas set ho gaya!');
        renderHistory();
      }
    });
  }

  function bindGlobalEvents() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) loginForm.addEventListener('submit', handleLoginSubmit);

    const demoBtn = document.getElementById('btn-demo-quick');
    if (demoBtn) demoBtn.addEventListener('click', handleDemoQuickLogin);

    document.querySelectorAll('#bottom-nav .nav-item').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.nav));
    });
  }

  function init() {
    bindGlobalEvents();
    if (state.session && state.session.loggedIn) {
      renderScreen('home');
    } else {
      renderScreen('login');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
