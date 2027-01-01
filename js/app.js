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
    const hasCustomShop =
      state.dataMode === 'real' || (state.userHasSavedData && !D.isDemoShopName(state.session.shopName));

    if (shopInput) {
      shopInput.value = hasCustomShop ? state.session.shopName || '' : '';
    }
    if (phoneInput) {
      phoneInput.value = hasCustomShop ? state.session.phone || '' : '';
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
      errEl.textContent = 'Kripya apni dukaan ka naam likhein.';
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
      phone: rawPhone || (state.dataMode === 'real' ? state.session.phone : '')
    };
    D.saveState(state);
    showToast(`${shopName} mein swagat hai!`);
    navigateTo('home');
  }

  function refreshActiveScreen() {
    if (currentScreen === 'home') renderHome();
    else if (currentScreen === 'bill') renderBill();
    else if (currentScreen === 'udhaar') renderUdhaar();
    else if (currentScreen === 'history') renderHistory();
    else renderLogin();
  }

  function openConfirmModal({ title, message, meta, confirmLabel = 'Haan, Karo', cancelLabel = 'Nahi, Rakho', isDanger = false, onConfirm }) {
    const dialog = document.getElementById('modal-confirm');
    if (!dialog) {
      if (confirm(message)) onConfirm();
      return;
    }

    dialog.innerHTML = `
      <div class="dialog-inner">
        <div class="dialog-head">
          <h2 id="modal-confirm-title" class="dialog-title">${escapeHTML(title || 'Confirm Karein')}</h2>
          <button type="button" class="dialog-close" data-close-dialog aria-label="Band karein">&times;</button>
        </div>
        <p class="confirm-message">${escapeHTML(message || '')}</p>
        ${meta ? `<div class="confirm-meta">${meta}</div>` : ''}
        <div class="quick-actions">
          <button type="button" class="btn btn-soft" data-close-dialog>${escapeHTML(cancelLabel)}</button>
          <button type="button" id="modal-confirm-ok" class="btn ${isDanger ? 'btn-danger' : 'btn-primary'}">${escapeHTML(confirmLabel)}</button>
        </div>
      </div>
    `;

    dialog.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });

    dialog.querySelector('#modal-confirm-ok').addEventListener('click', () => {
      dialog.close();
      if (typeof onConfirm === 'function') onConfirm();
    });

    if (!dialog.open) dialog.showModal();
  }

  function getLoginFormValues() {
    const shopInput = document.getElementById('login-shop-name');
    const phoneInput = document.getElementById('login-owner-phone');
    return {
      shopName: shopInput ? shopInput.value.trim() : '',
      phoneRaw: phoneInput ? phoneInput.value.trim() : '',
      phone: phoneInput ? D.cleanPhone(phoneInput.value) : ''
    };
  }

  function handleDemoQuickLogin() {
    const switchToDemo = () => {
      state = D.resetState(false);
      state.session = {
        ...state.session,
        loggedIn: true,
        shopName: D.DEMO_SHOP_NAME,
        phone: '9876543210'
      };
      D.saveState(state);
      billDraft = { editingBillId: null, customerId: '', mode: 'nakad', items: [] };
      selectedHistoryCustomerId = 'all';
      historyFilter = 'all';
      showToast('Demo dukaan (sample data) khul gayi!');
      navigateTo('home');
    };

    // Never overwrite real user-saved shop data silently
    if (state.dataMode === 'real' && D.hasUserSavedData(state)) {
      openConfirmModal({
        title: 'Demo Data Load Karein?',
        message: 'Aapki asli dukaan ka data pehle se save hai. Demo data load karne se woh badal jayega.',
        meta: `Abhi save hai: <strong>${state.customers.length} grahak</strong>, <strong>${state.bills.length} bills</strong>, <strong>${state.payments.length} jama</strong>. Pehle backup download karna better hoga.`,
        confirmLabel: 'Haan, Demo Kholo',
        cancelLabel: 'Ruko, Safe Rakho',
        isDanger: true,
        onConfirm: switchToDemo
      });
      return;
    }

    // Already in demo mode: just open without losing edits the user made
    if (state.dataMode === 'demo' && D.hasUserData(state)) {
      state.session = {
        ...state.session,
        loggedIn: true,
        shopName: state.session.shopName || D.DEMO_SHOP_NAME,
        phone: state.session.phone || '9876543210'
      };
      D.saveState(state);
      showToast('Demo dukaan khul gayi!');
      navigateTo('home');
      return;
    }

    switchToDemo();
  }

  function openEmptyShopModal({ onDone } = {}) {
    const dialog = document.getElementById('modal-confirm');
    if (!dialog) return;
    const hasSaved = D.hasUserSavedData(state);
    const defaultName = D.isDemoShopName(state.session.shopName) ? '' : state.session.shopName;
    const defaultPhone = D.isDemoShopName(state.session.shopName) ? '' : state.session.phone || '';

    dialog.innerHTML = `
      <div class="dialog-inner">
        <div class="dialog-head">
          <h2 id="modal-confirm-title" class="dialog-title">Meri Khali Dukaan Shuru Karein</h2>
          <button type="button" class="dialog-close" data-close-dialog aria-label="Band karein">&times;</button>
        </div>
        ${
          hasSaved
            ? `<div class="advance-warning-box">&#9888;&#65039; Aapka save kiya hua data (<strong>${state.customers.length} grahak</strong>, <strong>${state.bills.length} bills</strong>, <strong>${state.payments.length} jama</strong>) hat jayega aur Bill #1 se naya hisaab shuru hoga. Zaroorat ho to pehle Backup Download kar lein.</div>`
            : `<p class="confirm-message">Bilkul saaf hisaab (0 bills, 0 grahak) Bill #1 se shuru hoga. Apni dukaan ka naam likhein:</p>`
        }
        <form id="empty-shop-form" class="form-stack" novalidate>
          <div class="field">
            <label class="field-label" for="empty-shop-name">Dukaan ka naam</label>
            <input id="empty-shop-name" type="text" class="field-input" placeholder="Jaise: Patel Kirana Store" maxlength="40" value="${escapeHTML(defaultName)}" required>
          </div>
          <div class="field">
            <label class="field-label" for="empty-shop-phone">Mobile number (optional)</label>
            <input id="empty-shop-phone" type="tel" inputmode="numeric" class="field-input num" placeholder="10 digit number" maxlength="10" value="${escapeHTML(defaultPhone)}">
          </div>
          <p id="empty-shop-error" class="field-error" role="alert"></p>
          <div class="quick-actions">
            <button type="button" class="btn btn-soft" data-close-dialog>Cancel</button>
            <button type="submit" class="btn ${hasSaved ? 'btn-danger' : 'btn-primary'}">${hasSaved ? 'Haan, Khali Shuru' : 'Dukaan Shuru Karo'}</button>
          </div>
        </form>
      </div>
    `;

    dialog.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });

    dialog.querySelector('#empty-shop-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = dialog.querySelector('#empty-shop-name');
      const phoneInput = dialog.querySelector('#empty-shop-phone');
      const errEl = dialog.querySelector('#empty-shop-error');
      const shopName = nameInput.value.trim();
      const phoneRaw = phoneInput.value.trim();
      const phone = D.cleanPhone(phoneRaw);

      if (shopName.length < 2) {
        errEl.textContent = 'Kripya apni dukaan ka naam likhein.';
        nameInput.focus();
        return;
      }
      if (phoneRaw && phone.length !== 10) {
        errEl.textContent = 'Mobile number 10 digit ka hona chahiye (ya khali chhod dein).';
        phoneInput.focus();
        return;
      }

      state = D.startEmptyShop({ loggedIn: true, shopName, phone }, false);
      billDraft = { editingBillId: null, customerId: '', mode: 'nakad', items: [] };
      selectedHistoryCustomerId = 'all';
      historyFilter = 'all';
      dialog.close();
      showToast(`${shopName} tayyar hai! Bill #1 se shuru karein.`);
      if (typeof onDone === 'function') onDone();
      else navigateTo('home');
    });

    if (!dialog.open) dialog.showModal();
  }

  function handleStartEmptyShop() {
    const { shopName, phoneRaw, phone } = getLoginFormValues();
    const errEl = document.getElementById('login-error');
    const shopInput = document.getElementById('login-shop-name');
    const phoneInput = document.getElementById('login-owner-phone');

    // Always ask user for their own shop name instead of falling back to "Sharma Kirana Store"
    if (shopName.length < 2) {
      if (errEl) errEl.textContent = 'Kripya apni dukaan ka naam likhein.';
      if (shopInput) shopInput.focus();
      return;
    }

    if (phoneRaw && phone.length !== 10) {
      if (errEl) errEl.textContent = 'Mobile number 10 digit ka hona chahiye (ya khali chhod dein).';
      if (phoneInput) phoneInput.focus();
      return;
    }

    if (errEl) errEl.textContent = '';

    const doStartEmpty = () => {
      state = D.startEmptyShop(
        {
          loggedIn: true,
          shopName,
          phone: phone || ''
        },
        false
      );
      billDraft = { editingBillId: null, customerId: '', mode: 'nakad', items: [] };
      selectedHistoryCustomerId = 'all';
      historyFilter = 'all';
      showToast(`${shopName} tayyar hai! Bill #1 se shuru karein.`);
      navigateTo('home');
    };

    // Show data-loss warning ONLY when user has actually saved data themselves
    if (D.hasUserSavedData(state)) {
      openConfirmModal({
        title: 'Khali Dukaan Shuru Karein?',
        message: 'Isse aapke save kiye hue bills, grahak aur jama entries hat jayengi aur bilkul naya khali hisaab shuru hoga.',
        meta: `Abhi save hai: <strong>${state.customers.length} grahak</strong>, <strong>${state.bills.length} bills</strong>, <strong>${state.payments.length} jama</strong>. (${state.dataMode === 'real' ? 'Meri Dukaan' : 'Demo Data'})`,
        confirmLabel: 'Haan, Khali Shuru',
        cancelLabel: 'Nahi, Rakho',
        isDanger: true,
        onConfirm: doStartEmpty
      });
      return;
    }

    doStartEmpty();
  }

  function handleLogout() {
    state.session.loggedIn = false;
    D.saveState(state);
    showToast('Aap logout ho gaye hain.');
    renderScreen('login');
  }

  function startEditingBill(bill) {
    if (!bill) return;
    billDraft = {
      editingBillId: bill.id,
      customerId: bill.customerId || '',
      mode: bill.mode === 'udhaar' ? 'udhaar' : 'nakad',
      items: (bill.items || []).map((x, idx) => ({
        id: 'edit_' + Date.now() + '_' + idx,
        name: x.name,
        unit: x.unit || '',
        qty: Number(x.qty) || 1,
        rate: Number(x.rate) || 0
      }))
    };
    navigateTo('bill');
    showToast(`Bill #${bill.billNo} edit ke liye khul gaya.`);
  }

  function confirmDeleteBill(bill, onDeleted) {
    if (!bill) return;
    const advPreview = D.previewBillChangeAdvance(state, bill.id, null);
    const extra =
      bill.mode === 'udhaar'
        ? `Delete karte hi ${escapeHTML(bill.customerName)} ka udhaar aur aaj ki bikri apne aap update ho jayegi.`
        : 'Delete karte hi bikri ka total apne aap update ho jayega.';

    const warningHTML = advPreview.affected
      ? `<div class="advance-warning-box" style="margin-top:8px;">
          &#9888;&#65039; <strong>Warning:</strong> Yeh bill delete karne ke baad <strong>${escapeHTML(advPreview.customerName)}</strong> ki jama rakam udhaar se zyada ho jayegi. Unka balance <strong>Advance ${D.formatINR(advPreview.newAdvance)}</strong> dikhega.
        </div>`
      : '';

    openConfirmModal({
      title: advPreview.affected
        ? `Warning: Bill #${bill.billNo} Delete Karein?`
        : `Bill #${bill.billNo} Delete Karein?`,
      message: `Kya aap ${bill.customerName} ka ${D.formatINR(bill.total)} wala bill hatana chahte hain?`,
      meta: `${escapeHTML(D.formatDateLabel(bill.date))} ${bill.time ? '&bull; ' + escapeHTML(bill.time) : ''} &bull; ${bill.items.length} item<br>${extra}${warningHTML}`,
      confirmLabel: advPreview.affected ? 'Samajh Gaya, Delete Karo' : 'Haan, Delete Karo',
      cancelLabel: 'Nahi, Rakho',
      isDanger: true,
      onConfirm: () => {
        D.deleteBill(state, bill.id);
        state.userHasSavedData = true;
        D.saveState(state);
        if (billDraft.editingBillId === bill.id) {
          billDraft = { editingBillId: null, customerId: '', mode: 'nakad', items: [] };
        }
        const msg = advPreview.affected
          ? `Bill #${bill.billNo} delete hua — ${advPreview.customerName}: Advance ${D.formatINR(advPreview.newAdvance)}`
          : `Bill #${bill.billNo} delete ho gaya — hisaab update hua!`;
        showToast(msg);
        if (typeof onDeleted === 'function') onDeleted();
        else refreshActiveScreen();
      }
    });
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
        <div class="quick-actions" style="padding-top:8px;border-top:1px solid var(--border);">
          <button type="button" id="modal-edit-bill" class="btn btn-secondary btn-sm">Edit Bill</button>
          <button type="button" id="modal-delete-bill" class="btn btn-danger-soft btn-sm">Delete Bill</button>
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

    dialog.querySelector('#modal-edit-bill').addEventListener('click', () => {
      dialog.close();
      startEditingBill(bill);
    });

    dialog.querySelector('#modal-delete-bill').addEventListener('click', () => {
      dialog.close();
      confirmDeleteBill(bill);
    });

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
    const totalAdvance = D.getTotalAdvance(state);
    const dueCustomerCount = state.customers.filter((c) => D.getCustomerSummary(state, c.id).balance > 0).length;
    const advCustomerCount = state.customers.filter((c) => D.getCustomerSummary(state, c.id).advance > 0).length;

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
      : `<div class="empty-state">Aaj abhi koi bill nahi bana hai. Upar <strong>Naya Bill</strong> dabakar shuru karein!</div>`;

    const modeLabel = state.dataMode === 'real' ? 'Meri Dukaan' : 'Demo Data';

    el.innerHTML = `
      <header class="topbar">
        <div class="topbar-title-wrap">
          <p class="topbar-kicker">Dukaan OS &bull; ${modeLabel}</p>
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
            <span class="kpi-sub">${dueCustomerCount} baaki${advCustomerCount > 0 ? ` &bull; ${advCustomerCount} adv` : ''} &rarr;</span>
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
          totalAdvance > 0
            ? `<div id="home-advance-bar" class="advance-summary-bar">
                <span>Kul Advance (${advCustomerCount} grahak)</span>
                <strong class="num">Advance ${D.formatINR(totalAdvance)}</strong>
              </div>`
            : ''
        }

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

  // Draft state for Screen 3 (Naya Bill / Edit Bill)
  let billDraft = {
    editingBillId: null,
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
      state.userHasSavedData = true;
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
        const s = D.getCustomerSummary(state, c.id);
        let label = c.name;
        if (s.balance > 0) label = `${c.name} (Baaki ${D.formatINR(s.balance)})`;
        else if (s.advance > 0) label = `${c.name} (Advance ${D.formatINR(s.advance)})`;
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

    const editingBill = billDraft.editingBillId
      ? state.bills.find((b) => b.id === billDraft.editingBillId) || null
      : null;
    if (billDraft.editingBillId && !editingBill) {
      billDraft.editingBillId = null;
    }

    const grandTotal = getBillDraftTotal();

    el.innerHTML = `
      <header class="topbar">
        <div class="topbar-title-wrap">
          <p class="topbar-kicker">${editingBill ? `Edit Bill #${editingBill.billNo}` : `Bill #${state.nextBillNumber}`}</p>
          <h1 class="topbar-title">${editingBill ? 'Bill Edit Karo' : 'Naya Bill'}</h1>
        </div>
        <button id="bill-clear-btn" type="button" class="icon-btn" ${billDraft.items.length || editingBill ? '' : 'disabled style="opacity:0.45;"'}>${editingBill ? 'Cancel' : 'Saaf'}</button>
      </header>
      <main class="screen-content">
        ${
          editingBill
            ? `<div class="edit-banner" role="status">
                <div>
                  <div class="edit-banner-text">Bill #${editingBill.billNo} edit ho raha hai</div>
                  <div class="edit-banner-sub">${escapeHTML(D.formatDateLabel(editingBill.date))}${editingBill.time ? ' &bull; ' + escapeHTML(editingBill.time) : ''} &bull; Save karte hi udhaar apne aap sahi hoga.</div>
                </div>
                <button type="button" id="bill-delete-editing-btn" class="entry-mini-btn is-delete" style="padding:0 12px;">Delete</button>
              </div>`
            : ''
        }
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

        <div id="bill-advance-warning" class="advance-warning-box hidden" role="alert"></div>

        <p id="bill-submit-error" class="field-error" role="alert" style="text-align:center;"></p>

        <div class="form-stack">
          <button id="btn-save-whatsapp" type="button" class="btn btn-whatsapp btn-lg">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
            ${editingBill ? 'Update & WhatsApp par bhejo' : 'WhatsApp par bhejo'}
          </button>
          <button id="btn-save-bill" type="button" class="btn btn-primary btn-lg">
            ${editingBill ? 'Changes Save Karo' : 'Sirf Bill Save Karo'}
          </button>
        </div>
      </main>
    `;

    function getEditAdvancePreview() {
      if (!editingBill) return { affected: false };
      return D.previewBillChangeAdvance(state, editingBill.id, {
        customerId: billDraft.customerId || null,
        mode: billDraft.mode,
        total: getBillDraftTotal()
      });
    }

    function refreshAdvanceWarning() {
      const warnEl = el.querySelector('#bill-advance-warning');
      if (!warnEl) return;
      const preview = getEditAdvancePreview();
      if (preview.affected) {
        warnEl.innerHTML = `&#9888;&#65039; <strong>Warning:</strong> Is badlav ke baad <strong>${escapeHTML(preview.customerName)}</strong> ki jama rakam udhaar se zyada ho jayegi. Unka balance <strong>Advance ${D.formatINR(preview.newAdvance)}</strong> dikhega.`;
        warnEl.classList.remove('hidden');
      } else {
        warnEl.textContent = '';
        warnEl.classList.add('hidden');
      }
    }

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
      refreshAdvanceWarning();
    }

    function commitBillSave(openWhatsAppModal, advPreview) {
      const customer = billDraft.customerId
        ? state.customers.find((c) => c.id === billDraft.customerId)
        : null;

      let savedBill;
      const wasEditing = Boolean(editingBill);

      if (editingBill) {
        savedBill = D.updateBill(state, editingBill.id, {
          customerId: customer ? customer.id : null,
          customerName: customer ? customer.name : 'Nakad Grahak',
          mode: billDraft.mode,
          items: billDraft.items
        });
      } else {
        const total = getBillDraftTotal();
        savedBill = {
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
        state.bills.push(savedBill);
        state.nextBillNumber += 1;
      }

      state.userHasSavedData = true;
      D.saveState(state);

      // Reset draft after saving
      billDraft = { editingBillId: null, customerId: '', mode: 'nakad', items: [] };
      const msg =
        wasEditing && advPreview && advPreview.affected
          ? `Bill #${savedBill.billNo} update hua — ${advPreview.customerName}: Advance ${D.formatINR(advPreview.newAdvance)}`
          : wasEditing
            ? `Bill #${savedBill.billNo} update ho gaya!`
            : `Bill #${savedBill.billNo} save ho gaya!`;
      showToast(msg);

      if (openWhatsAppModal) {
        renderBill();
        openBillDoneModal(savedBill, !wasEditing);
      } else {
        navigateTo(wasEditing ? 'history' : 'home');
      }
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

      const advPreview = getEditAdvancePreview();
      if (editingBill && advPreview.affected) {
        openConfirmModal({
          title: 'Advance Balance Warning',
          message: `Is badlav ke baad ${advPreview.customerName} ki jama rakam udhaar se zyada ho jayegi.`,
          meta: `<div class="advance-warning-box">&#9888;&#65039; Unka balance <strong>Advance ${D.formatINR(advPreview.newAdvance)}</strong> dikhega (grahak ki list, history aur WhatsApp message mein).</div>`,
          confirmLabel: 'Haan, Save Karo',
          cancelLabel: 'Nahi, Wapas Dekho',
          isDanger: false,
          onConfirm: () => commitBillSave(openWhatsAppModal, advPreview)
        });
        return;
      }

      commitBillSave(openWhatsAppModal, advPreview);
    }

    refreshAdvanceWarning();

    // Bind events
    const deleteEditingBtn = el.querySelector('#bill-delete-editing-btn');
    if (deleteEditingBtn && editingBill) {
      deleteEditingBtn.addEventListener('click', () => {
        confirmDeleteBill(editingBill, () => navigateTo('history'));
      });
    }

    el.querySelector('#bill-customer-select').addEventListener('change', (e) => {
      billDraft.customerId = e.target.value;
      refreshAdvanceWarning();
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
        refreshAdvanceWarning();
      });
    });

    el.querySelector('#bill-clear-btn').addEventListener('click', () => {
      const wasEdit = Boolean(editingBill);
      billDraft = { editingBillId: null, customerId: '', mode: 'nakad', items: [] };
      if (wasEdit) {
        showToast('Edit cancel kar diya.');
        navigateTo('history');
      } else {
        renderBill();
        showToast('Bill saaf kar diya.');
      }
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

  function confirmDeletePayment(payment) {
    if (!payment) return;
    const before = D.getCustomerSummary(state, payment.customerId);
    const afterNet = Number((before.totalUdhaarBills - (before.totalPaid - Number(payment.amount))).toFixed(2));
    const impactText =
      afterNet > 0
        ? `Delete karne par unka baaki udhaar ${D.formatINR(afterNet)} ho jayega.`
        : afterNet < 0
          ? `Delete karne par unka Advance ${D.formatINR(Math.abs(afterNet))} reh jayega.`
          : 'Delete karne par unka hisaab ₹0 (saaf) ho jayega.';

    openConfirmModal({
      title: 'Jama Entry Delete Karein?',
      message: `Kya aap ${payment.customerName} ki ${D.formatINR(payment.amount)} wali jama entry delete karna chahte hain?`,
      meta: `${escapeHTML(D.formatDateLabel(payment.date))}${payment.time ? ' &bull; ' + escapeHTML(payment.time) : ''}${payment.note ? ' &bull; ' + escapeHTML(payment.note) : ''}<br>${impactText}`,
      confirmLabel: 'Haan, Delete Karo',
      cancelLabel: 'Nahi, Rakho',
      isDanger: true,
      onConfirm: () => {
        D.deletePayment(state, payment.id);
        state.userHasSavedData = true;
        D.saveState(state);
        showToast('Jama entry delete ho gayi — hisaab update hua!');
        refreshActiveScreen();
      }
    });
  }

  function openPaymentModal(customer, existingPayment = null) {
    const dialog = document.getElementById('modal-payment');
    if (!dialog || !customer) return;
    const isEdit = Boolean(existingPayment);
    const summary = D.getCustomerSummary(state, customer.id);
    const maxAllowed = isEdit
      ? D.getCustomerMaxPaymentForEdit(state, customer.id, existingPayment.id)
      : summary.balance;
    const hasAdv = summary.advance > 0;

    dialog.innerHTML = `
      <div class="dialog-inner">
        <div class="dialog-head">
          <h2 id="modal-payment-title" class="dialog-title">${isEdit ? 'Jama Entry Edit Karein' : 'Paisa Mila Entry'}</h2>
          <button type="button" class="dialog-close" data-close-dialog aria-label="Band karein">&times;</button>
        </div>
        <div class="card" style="padding:12px 14px;background:${hasAdv ? 'var(--primary-soft)' : 'var(--udhaar-soft)'};border-color:${hasAdv ? '#BFDBFE' : 'var(--udhaar-border)'};display:flex;align-items:center;justify-content:space-between;">
          <div>
            <div style="font-size:15px;font-weight:800;color:var(--text);">${escapeHTML(customer.name)}</div>
            <div style="font-size:12.5px;color:var(--text-muted);">${hasAdv ? 'Abhi jama Advance' : isEdit ? 'Max jama rakam' : 'Abhi baaki rakam'}</div>
          </div>
          <strong class="num" style="font-size:20px;color:${hasAdv ? 'var(--primary-dark)' : 'var(--udhaar)'};">${hasAdv ? `Advance ${D.formatINR(summary.advance)}` : D.formatINR(isEdit ? maxAllowed : summary.balance)}</strong>
        </div>
        ${
          isEdit && hasAdv
            ? `<div class="advance-warning-box">Is grahak ka <strong>Advance ${D.formatINR(summary.advance)}</strong> jama hai. Niche rakam kam karke save kar sakte hain ya is entry ko delete kar sakte hain.</div>`
            : ''
        }
        <form id="payment-entry-form" class="form-stack" novalidate>
          <div class="field">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <label class="field-label" for="pay-amount-input">Kitna paisa mila (&#8377;)</label>
              ${
                maxAllowed > 0
                  ? `<button type="button" id="btn-fill-full-due" class="text-link">Poora (${D.formatINR(maxAllowed)})</button>`
                  : ''
              }
            </div>
            <input id="pay-amount-input" type="number" inputmode="decimal" min="1" step="1" class="field-input num" placeholder="Jaise: 200" value="${isEdit ? escapeHTML(existingPayment.amount) : ''}" required>
          </div>
          <div class="field">
            <label class="field-label" for="pay-note-input">Tarika / Note (optional)</label>
            <input id="pay-note-input" type="text" class="field-input" placeholder="Jaise: Nakad jama ya UPI" maxlength="50" value="${isEdit ? escapeHTML(existingPayment.note || '') : ''}">
          </div>
          <p id="pay-error" class="field-error" role="alert"></p>
          <button type="submit" class="btn btn-primary btn-lg">${isEdit ? 'Changes Save Karein' : 'Jama Entry Save Karein'}</button>
          ${isEdit ? `<button type="button" id="btn-delete-payment-modal" class="btn btn-danger-soft">Yeh Jama Entry Delete Karein</button>` : ''}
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
        amountInput.value = maxAllowed;
      });
    }

    const delBtn = dialog.querySelector('#btn-delete-payment-modal');
    if (delBtn && isEdit) {
      delBtn.addEventListener('click', () => {
        dialog.close();
        confirmDeletePayment(existingPayment);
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
      if (amount > maxAllowed) {
        errEl.textContent = `Rakam udhaar (${D.formatINR(maxAllowed)}) se zyada nahi ho sakti.`;
        amountInput.focus();
        return;
      }

      if (isEdit) {
        D.updatePayment(state, existingPayment.id, {
          amount,
          note: noteInput.value.trim() || 'Nakad jama'
        });
        state.userHasSavedData = true;
        D.saveState(state);
        dialog.close();
        showToast(`${customer.name} ki jama entry update ho gayi!`);
      } else {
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
        state.userHasSavedData = true;
        D.saveState(state);
        dialog.close();
        showToast(`${customer.name} se ${D.formatINR(entry.amount)} jama hua!`);
      }

      refreshActiveScreen();
    });

    if (!dialog.open) dialog.showModal();
  }

  // SCREEN 4: UDHAAR
  function renderUdhaar() {
    const el = document.getElementById('screen-udhaar');
    const totalUdhaar = D.getTotalUdhaar(state);
    const totalAdvance = D.getTotalAdvance(state);
    const enriched = state.customers
      .map((c) => ({ ...c, summary: D.getCustomerSummary(state, c.id) }))
      .sort((a, b) => {
        // Show pending udhaar first (highest first), then advances (highest first), then settled
        if (b.summary.balance !== a.summary.balance) return b.summary.balance - a.summary.balance;
        return b.summary.advance - a.summary.advance;
      });

    const dueCount = enriched.filter((c) => c.summary.balance > 0).length;
    const advCount = enriched.filter((c) => c.summary.advance > 0).length;
    const activeCount = enriched.filter((c) => c.summary.balance > 0 || c.summary.advance > 0).length;

    const query = udhaarSearch.trim().toLowerCase();
    const visible = enriched.filter((c) => {
      const matchesFilter =
        udhaarFilter === 'all' ? true : c.summary.balance > 0 || c.summary.advance > 0;
      const matchesQuery = !query || c.name.toLowerCase().includes(query) || (c.phone || '').includes(query);
      return matchesFilter && matchesQuery;
    });

    const cardsHTML = visible.length
      ? visible
          .map((c) => {
            const hasDue = c.summary.balance > 0;
            const hasAdv = c.summary.advance > 0;
            const amountText = hasDue
              ? D.formatINR(c.summary.balance)
              : hasAdv
                ? `Advance ${D.formatINR(c.summary.advance)}`
                : '₹0';
            const amountCls = hasDue ? 'amount-udhaar' : hasAdv ? 'amount-advance' : 'amount-paid';
            const badgeCls = hasDue ? 'badge-udhaar' : hasAdv ? 'badge-advance' : 'badge-nakad';
            const badgeText = hasDue ? 'Baaki hai' : hasAdv ? 'Advance jama' : 'Hisaab saaf';
            return `
            <div class="udhaar-card" data-cust-card="${escapeHTML(c.id)}">
              <div class="udhaar-card-top">
                <div class="row-main">
                  <p class="row-title">${escapeHTML(c.name)}</p>
                  <p class="row-meta">${c.phone ? escapeHTML(c.phone) : 'Mobile number nahi hai'}</p>
                </div>
                <div class="row-right">
                  <div class="amount-lg num ${amountCls}">${amountText}</div>
                  <div class="row-meta" style="justify-content:flex-end;">
                    <span class="badge ${badgeCls}">${badgeText}</span>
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
            ? 'Badhiya! Abhi kisi bhi grahak par koi udhaar ya advance nahi hai.'
            : 'Koi grahak nahi mila.'
        }</div>`;

    el.innerHTML = `
      <header class="topbar">
        <div class="topbar-title-wrap">
          <p class="topbar-kicker">${dueCount} grahak baaki${advCount > 0 ? ` &bull; ${advCount} advance` : ''}</p>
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

        ${
          totalAdvance > 0
            ? `<div id="udhaar-advance-banner" class="advance-summary-bar">
                <span>Kul Advance (${advCount} grahak)</span>
                <strong class="num">Advance ${D.formatINR(totalAdvance)}</strong>
              </div>`
            : ''
        }

        <div class="field">
          <label class="sr-only" for="udhaar-search-input">Grahak khojein</label>
          <input id="udhaar-search-input" type="search" class="field-input" placeholder="Grahak ka naam ya mobile khojein..." value="${escapeHTML(udhaarSearch)}">
        </div>

        <div class="segmented" role="group" aria-label="Udhaar filter">
          <button type="button" class="seg-btn ${udhaarFilter === 'due' ? 'is-active' : ''}" data-udhaar-filter="due">${advCount > 0 ? `Baaki / Adv (${activeCount})` : `Sirf Baaki (${dueCount})`}</button>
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
      .map((c) => {
        const s = D.getCustomerSummary(state, c.id);
        let label = c.name;
        if (s.balance > 0) label = `${c.name} (Baaki ${D.formatINR(s.balance)})`;
        else if (s.advance > 0) label = `${c.name} (Advance ${D.formatINR(s.advance)})`;
        return `<option value="${escapeHTML(c.id)}" ${selectedHistoryCustomerId === c.id ? 'selected' : ''}>${escapeHTML(label)}</option>`;
      })
      .join('');

    let totalBought = 0;
    let totalPaid = 0;
    let totalDue = 0;
    let totalAdvance = 0;
    let advCount = 0;

    if (selectedCust) {
      const s = D.getCustomerSummary(state, selectedCust.id);
      totalBought = s.totalBought;
      totalPaid = s.totalPaid;
      totalDue = s.balance;
      totalAdvance = s.advance;
      advCount = s.advance > 0 ? 1 : 0;
    } else {
      totalBought = state.bills.reduce((sum, b) => sum + (Number(b.total) || 0), 0);
      totalPaid = state.payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
      totalDue = D.getTotalUdhaar(state);
      totalAdvance = D.getTotalAdvance(state);
      advCount = state.customers.filter((c) => D.getCustomerSummary(state, c.id).advance > 0).length;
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
            <div class="jama-card" data-payment-card="${escapeHTML(p.id)}">
              <div class="jama-card-top">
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
              </div>
              <div class="entry-actions">
                <button type="button" class="entry-mini-btn" data-edit-payment="${escapeHTML(p.id)}">Edit Jama</button>
                <button type="button" class="entry-mini-btn is-delete" data-delete-payment="${escapeHTML(p.id)}">Delete</button>
              </div>
            </div>`;
          })
          .join('')
      : `<div class="empty-state">Is filter mein abhi koi entry nahi hai.</div>`;

    const isRealMode = state.dataMode === 'real';

    el.innerHTML = `
      <header class="topbar">
        <div class="topbar-title-wrap">
          <p class="topbar-kicker">${selectedCust ? 'Chune hue grahak' : 'Sabhi records'}</p>
          <h1 class="topbar-title">Grahak History</h1>
        </div>
        <button id="btn-jump-data" type="button" class="icon-btn">Data</button>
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
            ${
              selectedCust && totalAdvance > 0
                ? `<div class="stat-tile is-advance">
                    <div class="stat-tile-label">Advance</div>
                    <div id="history-balance-tile" class="stat-tile-val num" style="font-size:14.5px;">Advance ${D.formatINR(totalAdvance)}</div>
                  </div>`
                : `<div class="stat-tile ${totalDue > 0 ? 'is-due' : ''}">
                    <div class="stat-tile-label">Abhi Baaki</div>
                    <div id="history-balance-tile" class="stat-tile-val num">${D.formatINR(totalDue)}</div>
                  </div>`
            }
          </div>

          ${
            !selectedCust && totalAdvance > 0
              ? `<div id="history-advance-bar" class="advance-summary-bar">
                  <span>Kul Advance (${advCount} grahak)</span>
                  <strong class="num">Advance ${D.formatINR(totalAdvance)}</strong>
                </div>`
              : ''
          }

          ${
            selectedCust && totalAdvance > 0
              ? `<div class="advance-summary-bar" style="font-weight:600;font-size:12.5px;">
                  <span>&#8505;&#65039; <strong>Advance ${D.formatINR(totalAdvance)}</strong> jama hai — agle udhaar bill mein apne aap adjust ho jayega.</span>
                </div>`
              : ''
          }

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

        <p class="helper-note">Bill par tap karke WhatsApp share, Edit ya Delete kar sakte hain.</p>

        <section id="data-backup-section" class="data-section-card" aria-label="Data aur Backup">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <h2 class="card-title" style="margin:0;">Data aur Backup</h2>
            <span class="mode-pill ${isRealMode ? 'is-real' : ''}">${isRealMode ? 'Meri Dukaan' : 'Demo Data'}</span>
          </div>

          <p class="field-hint">Apna saara hisaab safe rakhne ke liye backup file download karein ya purana backup wapas restore karein.</p>

          <p class="data-sub-label">Backup</p>
          <div class="quick-actions">
            <button id="btn-backup-download" type="button" class="btn btn-primary btn-sm" style="width:100%;">Backup Download</button>
            <button id="btn-backup-restore" type="button" class="btn btn-secondary btn-sm" style="width:100%;">Backup Restore</button>
          </div>
          <p id="backup-status-msg" class="field-error" role="alert" style="min-height:0;"></p>

          <p class="data-sub-label" style="margin-top:4px;">Dukaan Data Badlo</p>
          <div class="quick-actions">
            <button id="btn-switch-demo" type="button" class="btn btn-soft btn-sm" style="width:100%;">Demo Data</button>
            <button id="btn-switch-empty" type="button" class="btn btn-danger-soft btn-sm" style="width:100%;">Meri Khali Dukaan</button>
          </div>
        </section>
      </main>
    `;

    el.querySelector('#btn-jump-data').addEventListener('click', () => {
      const sec = el.querySelector('#data-backup-section');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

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

    el.querySelectorAll('[data-edit-payment]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const payment = state.payments.find((p) => p.id === btn.dataset.editPayment);
        if (!payment) return;
        const cust = state.customers.find((c) => c.id === payment.customerId) || {
          id: payment.customerId,
          name: payment.customerName,
          phone: ''
        };
        openPaymentModal(cust, payment);
      });
    });

    el.querySelectorAll('[data-delete-payment]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const payment = state.payments.find((p) => p.id === btn.dataset.deletePayment);
        if (payment) confirmDeletePayment(payment);
      });
    });

    el.querySelector('#btn-backup-download').addEventListener('click', handleBackupDownload);

    el.querySelector('#btn-backup-restore').addEventListener('click', () => {
      const fileInput = document.getElementById('backup-file-input');
      if (!fileInput) return;
      fileInput.value = '';
      fileInput.click();
    });

    el.querySelector('#btn-switch-demo').addEventListener('click', () => {
      const doSwitchDemo = () => {
        state = D.resetState(true);
        billDraft = { editingBillId: null, customerId: '', mode: 'nakad', items: [] };
        selectedHistoryCustomerId = 'all';
        historyFilter = 'all';
        showToast('Demo sample data load ho gaya!');
        renderHistory();
      };

      if (!D.hasUserSavedData(state)) {
        doSwitchDemo();
        return;
      }

      openConfirmModal({
        title: 'Demo Data Load Karein?',
        message: 'Isse aapka save kiya hua data hat kar shuruwala nakli sample data aa jayega.',
        meta: `Abhi save hai: <strong>${state.customers.length} grahak</strong>, <strong>${state.bills.length} bills</strong>, <strong>${state.payments.length} jama</strong>. Zaroorat ho to pehle Backup Download kar lein.`,
        confirmLabel: 'Haan, Demo Data Lao',
        cancelLabel: 'Nahi, Rakho',
        isDanger: true,
        onConfirm: doSwitchDemo
      });
    });

    el.querySelector('#btn-switch-empty').addEventListener('click', () => {
      openEmptyShopModal({ onDone: () => renderHistory() });
    });
  }

  function handleBackupDownload() {
    try {
      const payload = D.createBackupPayload(state);
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dukaan-os-backup-${D.dateISO(0)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Backup file download ho gayi!');
    } catch (err) {
      console.error('Backup download error:', err);
      showToast('Backup download nahi ho saka.');
    }
  }

  function handleBackupFileChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const statusEl = document.getElementById('backup-status-msg');
    if (statusEl) statusEl.textContent = '';

    const reader = new FileReader();
    reader.onload = () => {
      const result = D.parseBackupJSON(String(reader.result || ''));
      if (!result.ok) {
        if (statusEl) statusEl.textContent = result.error;
        showToast(result.error);
        return;
      }

      const incoming = result.state;
      const exportDate = result.exportedAt
        ? new Date(result.exportedAt).toLocaleString('en-IN')
        : 'Pata nahi';

      openConfirmModal({
        title: 'Backup Restore Karein?',
        message: 'Backup file sahi hai! Restore karne par abhi ka data is backup se badal jayega.',
        meta: `Backup mein hai: <strong>${incoming.customers.length} grahak</strong>, <strong>${incoming.bills.length} bills</strong>, <strong>${incoming.payments.length} jama</strong><br>Mode: <strong>${incoming.dataMode === 'real' ? 'Meri Dukaan' : 'Demo Data'}</strong> &bull; Date: ${escapeHTML(exportDate)}`,
        confirmLabel: 'Haan, Restore Karo',
        cancelLabel: 'Cancel',
        isDanger: false,
        onConfirm: () => {
          incoming.session.loggedIn = true;
          incoming.userHasSavedData = D.hasUserData(incoming);
          state = incoming;
          D.saveState(state);
          billDraft = { editingBillId: null, customerId: '', mode: 'nakad', items: [] };
          selectedHistoryCustomerId = 'all';
          historyFilter = 'all';
          showToast('Backup safaltapoorvak restore ho gaya!');
          renderHistory();
        }
      });
    };
    reader.onerror = () => {
      const msg = 'File padhne mein dikkat aayi.';
      if (statusEl) statusEl.textContent = msg;
      showToast(msg);
    };
    reader.readAsText(file);
  }

  function bindGlobalEvents() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) loginForm.addEventListener('submit', handleLoginSubmit);

    const demoBtn = document.getElementById('btn-demo-quick');
    if (demoBtn) demoBtn.addEventListener('click', handleDemoQuickLogin);

    const emptyBtn = document.getElementById('btn-empty-shop');
    if (emptyBtn) emptyBtn.addEventListener('click', handleStartEmptyShop);

    const fileInput = document.getElementById('backup-file-input');
    if (fileInput) fileInput.addEventListener('change', handleBackupFileChange);

    document.querySelectorAll('#bottom-nav .nav-item').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.nav));
    });

    document.querySelectorAll('dialog.app-dialog').forEach((dialog) => {
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.close();
      });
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
