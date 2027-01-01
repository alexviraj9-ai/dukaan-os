(function () {
  const STORAGE_KEY = 'dukaan_os_state_v1';

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function dateISO(daysAgo = 0) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - daysAgo);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function nowTimeLabel() {
    const d = new Date();
    return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
  }

  const DEFAULT_ITEMS = [
    { id: 'i1', name: 'Aata (Chakki)', unit: '5 kg', rate: 210 },
    { id: 'i2', name: 'Basmati Chawal', unit: '1 kg', rate: 95 },
    { id: 'i3', name: 'Cheeni', unit: '1 kg', rate: 46 },
    { id: 'i4', name: 'Sarso Tel', unit: '1 L', rate: 165 },
    { id: 'i5', name: 'Toor Dal', unit: '1 kg', rate: 148 },
    { id: 'i6', name: 'Chai Patti', unit: '250 g', rate: 120 },
    { id: 'i7', name: 'Namak', unit: '1 kg', rate: 28 },
    { id: 'i8', name: 'Nahane ka Sabun', unit: '1 pc', rate: 35 },
    { id: 'i9', name: 'Biscuit Packet', unit: '1 pkt', rate: 10 },
    { id: 'i10', name: 'Doodh', unit: '1 L', rate: 66 },
    { id: 'i11', name: 'Besan', unit: '500 g', rate: 58 },
    { id: 'i12', name: 'Noodles', unit: '1 pkt', rate: 14 }
  ];

  function cloneDefaultItems() {
    return DEFAULT_ITEMS.map((item) => ({ ...item }));
  }

  const DEMO_SHOP_NAME = 'Sharma Kirana Store';

  function createEmptyState(sessionOverrides = {}) {
    return {
      dataMode: 'real',
      userHasSavedData: false,
      session: {
        loggedIn: false,
        shopName: String(sessionOverrides.shopName || '').trim(),
        ownerName: sessionOverrides.ownerName || '',
        phone: sessionOverrides.phone || ''
      },
      nextBillNumber: 1,
      items: cloneDefaultItems(),
      customers: [],
      bills: [],
      payments: []
    };
  }

  function createSampleState() {
    const today = dateISO(0);
    const yesterday = dateISO(1);
    const twoDaysAgo = dateISO(2);
    const fourDaysAgo = dateISO(4);
    const sixDaysAgo = dateISO(6);

    return {
      dataMode: 'demo',
      userHasSavedData: false,
      session: {
        loggedIn: false,
        shopName: DEMO_SHOP_NAME,
        ownerName: 'Rajesh Sharma',
        phone: '9876543210'
      },
      nextBillNumber: 108,
      items: cloneDefaultItems(),
      customers: [
        { id: 'c1', name: 'Ramesh Gupta', phone: '9811122233', createdAt: sixDaysAgo },
        { id: 'c2', name: 'Sunita Devi', phone: '9822233344', createdAt: sixDaysAgo },
        { id: 'c3', name: 'Mahesh Yadav', phone: '9833344455', createdAt: fourDaysAgo },
        { id: 'c4', name: 'Priya Verma', phone: '9844455566', createdAt: fourDaysAgo },
        { id: 'c5', name: 'Anil Kumar', phone: '9855566677', createdAt: twoDaysAgo }
      ],
      bills: [
        {
          id: 'b101',
          billNo: 101,
          customerId: 'c1',
          customerName: 'Ramesh Gupta',
          mode: 'udhaar',
          date: sixDaysAgo,
          time: '10:15 AM',
          items: [
            { name: 'Aata (Chakki)', qty: 2, rate: 210, unit: '5 kg' },
            { name: 'Sarso Tel', qty: 2, rate: 165, unit: '1 L' },
            { name: 'Cheeni', qty: 2, rate: 46, unit: '1 kg' }
          ],
          total: 842
        },
        {
          id: 'b102',
          billNo: 102,
          customerId: 'c2',
          customerName: 'Sunita Devi',
          mode: 'udhaar',
          date: fourDaysAgo,
          time: '5:30 PM',
          items: [
            { name: 'Basmati Chawal', qty: 3, rate: 95, unit: '1 kg' },
            { name: 'Toor Dal', qty: 2, rate: 148, unit: '1 kg' },
            { name: 'Chai Patti', qty: 1, rate: 120, unit: '250 g' }
          ],
          total: 701
        },
        {
          id: 'b103',
          billNo: 103,
          customerId: 'c3',
          customerName: 'Mahesh Yadav',
          mode: 'udhaar',
          date: twoDaysAgo,
          time: '11:45 AM',
          items: [
            { name: 'Aata (Chakki)', qty: 1, rate: 210, unit: '5 kg' },
            { name: 'Besan', qty: 2, rate: 58, unit: '500 g' },
            { name: 'Namak', qty: 2, rate: 28, unit: '1 kg' }
          ],
          total: 382
        },
        {
          id: 'b104',
          billNo: 104,
          customerId: 'c4',
          customerName: 'Priya Verma',
          mode: 'nakad',
          date: yesterday,
          time: '6:10 PM',
          items: [
            { name: 'Doodh', qty: 2, rate: 66, unit: '1 L' },
            { name: 'Biscuit Packet', qty: 4, rate: 10, unit: '1 pkt' },
            { name: 'Noodles', qty: 3, rate: 14, unit: '1 pkt' }
          ],
          total: 214
        },
        {
          id: 'b105',
          billNo: 105,
          customerId: 'c1',
          customerName: 'Ramesh Gupta',
          mode: 'udhaar',
          date: today,
          time: '9:20 AM',
          items: [
            { name: 'Toor Dal', qty: 1, rate: 148, unit: '1 kg' },
            { name: 'Cheeni', qty: 2, rate: 46, unit: '1 kg' },
            { name: 'Chai Patti', qty: 1, rate: 120, unit: '250 g' }
          ],
          total: 360
        },
        {
          id: 'b106',
          billNo: 106,
          customerId: null,
          customerName: 'Nakad Grahak',
          mode: 'nakad',
          date: today,
          time: '11:05 AM',
          items: [
            { name: 'Aata (Chakki)', qty: 1, rate: 210, unit: '5 kg' },
            { name: 'Sarso Tel', qty: 1, rate: 165, unit: '1 L' },
            { name: 'Nahane ka Sabun', qty: 3, rate: 35, unit: '1 pc' }
          ],
          total: 480
        },
        {
          id: 'b107',
          billNo: 107,
          customerId: 'c5',
          customerName: 'Anil Kumar',
          mode: 'udhaar',
          date: today,
          time: '1:40 PM',
          items: [
            { name: 'Basmati Chawal', qty: 2, rate: 95, unit: '1 kg' },
            { name: 'Doodh', qty: 2, rate: 66, unit: '1 L' },
            { name: 'Namak', qty: 1, rate: 28, unit: '1 kg' }
          ],
          total: 350
        }
      ],
      payments: [
        {
          id: 'p201',
          customerId: 'c1',
          customerName: 'Ramesh Gupta',
          amount: 400,
          date: yesterday,
          time: '7:00 PM',
          note: 'Nakad jama'
        },
        {
          id: 'p202',
          customerId: 'c2',
          customerName: 'Sunita Devi',
          amount: 250,
          date: twoDaysAgo,
          time: '4:15 PM',
          note: 'Adha paisa mila'
        }
      ]
    };
  }

  // Ensures old saved localStorage data (v1) never breaks after updates
  function normalizeState(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.bills) || !Array.isArray(raw.customers)) {
      return null;
    }

    const session = raw.session && typeof raw.session === 'object' ? raw.session : {};
    const bills = raw.bills
      .filter((b) => b && typeof b === 'object')
      .map((b, idx) => {
        const safeItems = Array.isArray(b.items)
          ? b.items
              .filter((it) => it && typeof it === 'object')
              .map((it) => ({
                name: String(it.name || 'Item'),
                unit: String(it.unit || ''),
                qty: Number(it.qty) || 0,
                rate: Number(it.rate) || 0
              }))
          : [];
        const calcTotal = Number(
          safeItems.reduce((sum, it) => sum + it.qty * it.rate, 0).toFixed(2)
        );
        const total = Number.isFinite(Number(b.total)) ? Number(Number(b.total).toFixed(2)) : calcTotal;
        return {
          ...b,
          id: String(b.id || `b_legacy_${idx}_${Date.now()}`),
          billNo: Number(b.billNo) || idx + 1,
          customerId: b.customerId || null,
          customerName: String(b.customerName || 'Nakad Grahak'),
          mode: b.mode === 'udhaar' ? 'udhaar' : 'nakad',
          date: typeof b.date === 'string' && b.date ? b.date : dateISO(0),
          time: typeof b.time === 'string' ? b.time : '',
          items: safeItems,
          total
        };
      });

    const customers = raw.customers
      .filter((c) => c && typeof c === 'object' && c.id)
      .map((c) => ({
        ...c,
        id: String(c.id),
        name: String(c.name || 'Grahak'),
        phone: cleanPhone(c.phone || ''),
        createdAt: typeof c.createdAt === 'string' && c.createdAt ? c.createdAt : dateISO(0)
      }));

    const payments = Array.isArray(raw.payments)
      ? raw.payments
          .filter((p) => p && typeof p === 'object' && p.customerId)
          .map((p, idx) => ({
            ...p,
            id: String(p.id || `p_legacy_${idx}_${Date.now()}`),
            customerId: String(p.customerId),
            customerName: String(p.customerName || 'Grahak'),
            amount: Number((Number(p.amount) || 0).toFixed(2)),
            date: typeof p.date === 'string' && p.date ? p.date : dateISO(0),
            time: typeof p.time === 'string' ? p.time : '',
            note: String(p.note || '')
          }))
      : [];

    const maxBillNo = bills.reduce((max, b) => Math.max(max, Number(b.billNo) || 0), 0);
    const rawNext = Number(raw.nextBillNumber) || 1;
    const nextBillNumber = Math.max(rawNext, maxBillNo + 1);

    const items = Array.isArray(raw.items) && raw.items.length > 0 ? raw.items : cloneDefaultItems();

    const dataMode = raw.dataMode === 'real' ? 'real' : 'demo';
    let userHasSavedData = false;
    if (typeof raw.userHasSavedData === 'boolean') {
      userHasSavedData = raw.userHasSavedData;
    } else if (dataMode === 'real') {
      userHasSavedData = bills.length > 0 || customers.length > 0 || payments.length > 0;
    } else {
      // Legacy demo-mode state: detect if user actually edited/added any record
      const modifiedRecord =
        bills.some((b) => Boolean(b.editedAt) || String(b.id).startsWith('b_') || String(b.id).startsWith('b_legacy_')) ||
        payments.some((p) => Boolean(p.editedAt) || String(p.id).startsWith('p_')) ||
        customers.some((c) => String(c.id).startsWith('c_'));
      const changedCounts = bills.length !== 7 || customers.length !== 5 || payments.length !== 2;
      userHasSavedData = modifiedRecord || changedCounts;
    }

    return {
      dataMode,
      userHasSavedData,
      session: {
        loggedIn: Boolean(session.loggedIn),
        shopName: String(session.shopName || (dataMode === 'demo' ? DEMO_SHOP_NAME : '')).trim(),
        ownerName: String(session.ownerName || ''),
        phone: cleanPhone(session.phone || '')
      },
      nextBillNumber,
      items,
      customers,
      bills,
      payments
    };
  }

  function hasUserData(state) {
    if (!state) return false;
    return state.bills.length > 0 || state.customers.length > 0 || state.payments.length > 0;
  }

  function hasUserSavedData(state) {
    return Boolean(state && state.userHasSavedData && hasUserData(state));
  }

  function isDemoShopName(name) {
    const clean = String(name || '').trim().toLowerCase();
    return !clean || clean === DEMO_SHOP_NAME.toLowerCase();
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createSampleState();
        saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      const normalized = normalizeState(parsed);
      if (!normalized) {
        const fresh = createSampleState();
        saveState(fresh);
        return fresh;
      }
      return normalized;
    } catch (err) {
      console.error('Data load error:', err);
      return createSampleState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Data save error:', err);
    }
  }

  function resetState(keepLogin = true) {
    const current = loadState();
    const fresh = createSampleState();
    if (keepLogin && current.session && current.session.loggedIn) {
      fresh.session = { ...current.session };
    }
    saveState(fresh);
    return fresh;
  }

  function startEmptyShop(sessionOverrides = {}, keepLogin = true) {
    const current = loadState();
    const baseSession = keepLogin && current.session ? current.session : {};
    const overrideName = String(sessionOverrides.shopName || '').trim();
    const baseName = isDemoShopName(baseSession.shopName) ? '' : String(baseSession.shopName || '').trim();
    const empty = createEmptyState({
      shopName: overrideName || baseName,
      ownerName: sessionOverrides.ownerName !== undefined ? sessionOverrides.ownerName : baseSession.ownerName || '',
      phone: sessionOverrides.phone !== undefined ? sessionOverrides.phone : baseSession.phone || ''
    });
    empty.session.loggedIn = Boolean(keepLogin && (sessionOverrides.loggedIn || baseSession.loggedIn));
    saveState(empty);
    return empty;
  }

  function formatINR(amount) {
    const num = Number(amount) || 0;
    const hasDecimal = Math.abs(num % 1) > 0.001;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: hasDecimal ? 2 : 0,
      maximumFractionDigits: 2
    }).format(num);
  }

  function formatDateLabel(iso) {
    if (!iso) return '';
    if (iso === dateISO(0)) return 'Aaj';
    if (iso === dateISO(1)) return 'Kal';
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function getCustomerSummary(state, customerId) {
    const bills = state.bills.filter((b) => b.customerId === customerId);
    const payments = state.payments.filter((p) => p.customerId === customerId);

    const totalBought = bills.reduce((sum, b) => sum + (Number(b.total) || 0), 0);
    const totalUdhaarBills = bills
      .filter((b) => b.mode === 'udhaar')
      .reduce((sum, b) => sum + (Number(b.total) || 0), 0);
    const totalPaidOnUdhaar = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const totalNakad = bills
      .filter((b) => b.mode === 'nakad')
      .reduce((sum, b) => sum + (Number(b.total) || 0), 0);

    const netBalance = Number((totalUdhaarBills - totalPaidOnUdhaar).toFixed(2));
    const balance = Math.max(0, netBalance);
    const advance = Math.max(0, Number((-netBalance).toFixed(2)));
    return {
      totalBought,
      totalUdhaarBills,
      totalPaid: totalPaidOnUdhaar,
      totalNakad,
      netBalance,
      balance,
      advance,
      billCount: bills.length,
      paymentCount: payments.length
    };
  }

  function getTotalUdhaar(state) {
    return Number(
      state.customers.reduce((sum, c) => sum + getCustomerSummary(state, c.id).balance, 0).toFixed(2)
    );
  }

  function getTotalAdvance(state) {
    return Number(
      state.customers.reduce((sum, c) => sum + getCustomerSummary(state, c.id).advance, 0).toFixed(2)
    );
  }

  // Checks if deleting (nextBillOrNull === null) or editing a bill will cause/increase Advance on the original customer
  function previewBillChangeAdvance(state, billId, nextBillOrNull = null) {
    const oldBill = state.bills.find((b) => b.id === billId);
    if (!oldBill || !oldBill.customerId) {
      return { affected: false, oldAdvance: 0, newAdvance: 0 };
    }

    const customerId = oldBill.customerId;
    const before = getCustomerSummary(state, customerId);

    const oldUdhaarImpact = oldBill.mode === 'udhaar' ? Number(oldBill.total) || 0 : 0;
    const newUdhaarImpact =
      nextBillOrNull && nextBillOrNull.customerId === customerId && nextBillOrNull.mode === 'udhaar'
        ? Number(nextBillOrNull.total) || 0
        : 0;

    const newTotalUdhaarBills = Number((before.totalUdhaarBills - oldUdhaarImpact + newUdhaarImpact).toFixed(2));
    const newNetBalance = Number((newTotalUdhaarBills - before.totalPaid).toFixed(2));
    const newBalance = Math.max(0, newNetBalance);
    const newAdvance = Math.max(0, Number((-newNetBalance).toFixed(2)));

    return {
      affected: newAdvance > before.advance + 0.001,
      customerId,
      customerName: oldBill.customerName,
      oldBalance: before.balance,
      oldAdvance: before.advance,
      newBalance,
      newAdvance,
      newNetBalance
    };
  }

  function getTodaySales(state) {
    const today = dateISO(0);
    return state.bills
      .filter((b) => b.date === today)
      .reduce((sum, b) => sum + (Number(b.total) || 0), 0);
  }

  function getTodayBillCount(state) {
    const today = dateISO(0);
    return state.bills.filter((b) => b.date === today).length;
  }

  function getTodayCashSales(state) {
    const today = dateISO(0);
    return state.bills
      .filter((b) => b.date === today && b.mode === 'nakad')
      .reduce((sum, b) => sum + (Number(b.total) || 0), 0);
  }

  function getTodayJama(state) {
    const today = dateISO(0);
    return state.payments
      .filter((p) => p.date === today)
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  }

  function cleanPhone(phone) {
    return String(phone || '').replace(/\D/g, '').slice(-10);
  }

  function buildWhatsAppText(state, bill) {
    const shop = (state.session && state.session.shopName) || 'Dukaan OS Store';
    const lines = [
      `*${shop}*`,
      `Bill #${bill.billNo} | ${formatDateLabel(bill.date)}`,
      `Grahak: ${bill.customerName}`,
      `Payment: ${bill.mode === 'udhaar' ? 'Udhaar (Baaki)' : 'Nakad (Paid)'}`,
      '------------------------'
    ];

    bill.items.forEach((item, idx) => {
      const lineTotal = Number((item.qty * item.rate).toFixed(2));
      lines.push(`${idx + 1}. ${item.name} - ${item.qty} x ${formatINR(item.rate)} = ${formatINR(lineTotal)}`);
    });

    lines.push('------------------------');
    lines.push(`*Kul Total: ${formatINR(bill.total)}*`);

    if (bill.customerId) {
      const summary = getCustomerSummary(state, bill.customerId);
      if (summary.balance > 0) {
        lines.push(`Abhi kul baaki udhaar: ${formatINR(summary.balance)}`);
      } else if (summary.advance > 0) {
        lines.push(`Advance ${formatINR(summary.advance)} jama hai`);
      }
    }

    lines.push('Dhanyavaad! Phir aaiye.');
    return lines.join('\n');
  }

  function buildWhatsAppUrl(state, bill) {
    const text = buildWhatsAppText(state, bill);
    let phone = '';
    if (bill.customerId) {
      const customer = state.customers.find((c) => c.id === bill.customerId);
      if (customer) phone = cleanPhone(customer.phone);
    }
    const encoded = encodeURIComponent(text);
    return phone.length === 10
      ? `https://wa.me/91${phone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  }

  function updateBill(state, billId, updates) {
    const idx = state.bills.findIndex((b) => b.id === billId);
    if (idx === -1) return null;
    const old = state.bills[idx];
    const items = Array.isArray(updates.items) ? updates.items : old.items;
    const total = Number(
      items.reduce((sum, x) => sum + (Number(x.qty) || 0) * (Number(x.rate) || 0), 0).toFixed(2)
    );
    const updated = {
      ...old,
      customerId: updates.customerId !== undefined ? updates.customerId : old.customerId,
      customerName: updates.customerName !== undefined ? updates.customerName : old.customerName,
      mode: updates.mode === 'udhaar' ? 'udhaar' : 'nakad',
      items: items.map((x) => ({
        name: String(x.name || '').trim(),
        unit: String(x.unit || ''),
        qty: Number(x.qty),
        rate: Number(x.rate)
      })),
      total,
      editedAt: new Date().toISOString()
    };
    state.bills[idx] = updated;
    return updated;
  }

  function deleteBill(state, billId) {
    const idx = state.bills.findIndex((b) => b.id === billId);
    if (idx === -1) return null;
    const [removed] = state.bills.splice(idx, 1);
    return removed;
  }

  function getCustomerMaxPaymentForEdit(state, customerId, editingPaymentId = null) {
    const totalUdhaarBills = state.bills
      .filter((b) => b.customerId === customerId && b.mode === 'udhaar')
      .reduce((sum, b) => sum + (Number(b.total) || 0), 0);
    const otherPayments = state.payments
      .filter((p) => p.customerId === customerId && p.id !== editingPaymentId)
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    return Math.max(0, Number((totalUdhaarBills - otherPayments).toFixed(2)));
  }

  function updatePayment(state, paymentId, updates) {
    const idx = state.payments.findIndex((p) => p.id === paymentId);
    if (idx === -1) return null;
    const old = state.payments[idx];
    const updated = {
      ...old,
      amount: Number((Number(updates.amount) || 0).toFixed(2)),
      note: updates.note !== undefined ? String(updates.note).trim() || 'Nakad jama' : old.note,
      editedAt: new Date().toISOString()
    };
    state.payments[idx] = updated;
    return updated;
  }

  function deletePayment(state, paymentId) {
    const idx = state.payments.findIndex((p) => p.id === paymentId);
    if (idx === -1) return null;
    const [removed] = state.payments.splice(idx, 1);
    return removed;
  }

  function createBackupPayload(state) {
    return {
      app: 'Dukaan OS',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: state
    };
  }

  function parseBackupJSON(rawText) {
    if (typeof rawText !== 'string' || !rawText.trim()) {
      return { ok: false, error: 'Backup file khali hai.' };
    }
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      return { ok: false, error: 'Yeh sahi JSON backup file nahi hai.' };
    }
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Backup file ka format galat hai.' };
    }

    // Support both wrapped { app: "Dukaan OS", data: {...} } and raw state object
    const candidate = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    if (!Array.isArray(candidate.bills) || !Array.isArray(candidate.customers)) {
      return { ok: false, error: 'Is file mein Dukaan OS ke bills ya grahak data nahi mile.' };
    }
    if (candidate.payments !== undefined && !Array.isArray(candidate.payments)) {
      return { ok: false, error: 'Backup file mein jama entries ka format sahi nahi hai.' };
    }

    const normalized = normalizeState(candidate);
    if (!normalized) {
      return { ok: false, error: 'Backup data read nahi ho saka.' };
    }

    return {
      ok: true,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : null,
      state: normalized
    };
  }

  window.DukaanData = {
    DEMO_SHOP_NAME,
    dateISO,
    nowTimeLabel,
    loadState,
    saveState,
    resetState,
    startEmptyShop,
    hasUserData,
    hasUserSavedData,
    isDemoShopName,
    normalizeState,
    formatINR,
    formatDateLabel,
    cleanPhone,
    getCustomerSummary,
    getCustomerMaxPaymentForEdit,
    getTotalUdhaar,
    getTotalAdvance,
    previewBillChangeAdvance,
    getTodaySales,
    getTodayBillCount,
    getTodayCashSales,
    getTodayJama,
    updateBill,
    deleteBill,
    updatePayment,
    deletePayment,
    createBackupPayload,
    parseBackupJSON,
    buildWhatsAppText,
    buildWhatsAppUrl
  };
})();
