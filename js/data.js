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

  function createSampleState() {
    const today = dateISO(0);
    const yesterday = dateISO(1);
    const twoDaysAgo = dateISO(2);
    const fourDaysAgo = dateISO(4);
    const sixDaysAgo = dateISO(6);

    return {
      session: {
        loggedIn: false,
        shopName: 'Sharma Kirana Store',
        ownerName: 'Rajesh Sharma',
        phone: '9876543210'
      },
      nextBillNumber: 108,
      items: [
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
      ],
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

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createSampleState();
        saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.bills) || !Array.isArray(parsed.customers)) {
        const fresh = createSampleState();
        saveState(fresh);
        return fresh;
      }
      return parsed;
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

    const balance = Math.max(0, Number((totalUdhaarBills - totalPaidOnUdhaar).toFixed(2)));
    return {
      totalBought,
      totalUdhaarBills,
      totalPaid: totalPaidOnUdhaar,
      totalNakad,
      balance,
      billCount: bills.length,
      paymentCount: payments.length
    };
  }

  function getTotalUdhaar(state) {
    return state.customers.reduce((sum, c) => sum + getCustomerSummary(state, c.id).balance, 0);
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

  window.DukaanData = {
    dateISO,
    nowTimeLabel,
    loadState,
    saveState,
    resetState,
    formatINR,
    formatDateLabel,
    cleanPhone,
    getCustomerSummary,
    getTotalUdhaar,
    getTodaySales,
    getTodayBillCount,
    getTodayCashSales,
    getTodayJama,
    buildWhatsAppText,
    buildWhatsAppUrl
  };
})();
