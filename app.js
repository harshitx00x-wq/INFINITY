/**
 * Infinity IT Hub - Client-side Interactive Application
 * Logic for routing tabs, document registration wizards, website order calculations,
 * WhatsApp redirection API, detailed fee calculations, and the IT Support Chatbot.
 */

// Global State Object
const state = {
  theme: 'dark',
  currentTab: 'home',
  portalSubTab: 'pan',
  panStep: 1,
  webOrder: {
    type: 'business',
    name: '',
    contact: '',
    desc: '',
    addons: ['contact-chat', 'seo'],
    basePrice: 7999,
    addonsPrice: 1498,
    totalPrice: 9497,
    token: ''
  },
  activeInvoices: [] // Dynamic estimates
};

// Pricing lists for the website order configurator
const WEB_PRICING = {
  types: {
    portfolio: 2999,
    landing: 3999,
    business: 7999,
    ecommerce: 14999,
    custom: 24999
  },
  addons: {
    'contact-chat': 499,
    'maps': 299,
    'payment': 1999,
    'seo': 999,
    'blog': 1499,
    'admin': 2999
  }
};

// Document elements initialized on DOM load
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initPanForm();

  initAadhaarHelper();
  initWebsiteOrder();
  initCalculator();
  initChatWidget();
});

// ==========================================================================
// 1. THEME & NAVIGATION CONTROLLERS
// ==========================================================================
function initTheme() {
  const savedTheme = localStorage.getItem('inf-theme') || 'dark';
  setTheme(savedTheme);

  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    const newTheme = state.theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  });
}

function setTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('inf-theme', theme);
}

function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');

  // Tab switching click handlers
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const tabId = link.getAttribute('data-tab');
      if (tabId) {
        e.preventDefault();
        switchTab(tabId);
        
        // Close mobile overlay
        mobileNav.classList.remove('open');
        mobileMenuBtn.classList.remove('active');
      }
    });
  });

  // Mobile menu click toggle
  mobileMenuBtn.addEventListener('click', () => {
    mobileNav.classList.toggle('open');
    mobileMenuBtn.classList.toggle('active');
  });

  // Watch hash route direct navigation
  window.addEventListener('hashchange', handleHashRoute);
  handleHashRoute();
}

function handleHashRoute() {
  const hash = window.location.hash.replace('#', '');
  const validTabs = ['home', 'services', 'portal', 'weborder', 'calculator', 'contact'];
  if (validTabs.includes(hash)) {
    switchTab(hash);
  }
}

function switchTab(tabId) {
  state.currentTab = tabId;
  window.location.hash = tabId;

  // Set active link classes
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
    if (link.getAttribute('data-tab') === tabId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Toggle visible panels
  document.querySelectorAll('.tab-panel').forEach(panel => {
    if (panel.id === `tab-${tabId}`) {
      panel.classList.add('active');
    } else {
      panel.classList.remove('active');
    }
  });

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Redirect utility from services cards straight to portal subtabs
function goToPortal(subtabId) {
  switchTab('portal');
  switchPortalSubTab(subtabId);
}

function switchPortalSubTab(subtabId) {
  state.portalSubTab = subtabId;
  
  // Update buttons state
  document.querySelectorAll('.portal-nav-btn').forEach(btn => {
    if (btn.id === `pbtn-${subtabId}`) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Toggle sub-panels
  document.querySelectorAll('.portal-subtab-panel').forEach(panel => {
    if (panel.id === `subtab-${subtabId}`) {
      panel.classList.add('active');
    } else {
      panel.classList.remove('active');
    }
  });
}

// ==========================================================================
// 2. PAN CARD ASSISTANCE FORM WIZARD
// ==========================================================================
function initPanForm() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('pan-dob').max = today;
}

function nextPanStep(currentStep) {
  if (validatePanStep(currentStep)) {
    const nextStep = currentStep + 1;
    setPanStep(nextStep);
    
    if (nextStep === 3) {
      populatePanReview();
    }
  }
}

function prevPanStep(currentStep) {
  setPanStep(currentStep - 1);
}

function setPanStep(step) {
  state.panStep = step;
  
  // Update indicators
  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById(`pan-step-${i}`);
    if (el) {
      if (i < step) el.className = 'step completed';
      else if (i === step) el.className = 'step active';
      else el.className = 'step';
    }
  }

  // Update sheet visibility
  for (let i = 1; i <= 4; i++) {
    const sheet = document.getElementById(`pan-sheet-${i}`);
    if (sheet) {
      if (i === step) sheet.classList.add('active');
      else sheet.classList.remove('active');
    }
  }
}

function validatePanStep(step) {
  if (step === 1) {
    const name = document.getElementById('pan-name').value.trim();
    const dob = document.getElementById('pan-dob').value;
    const phone = document.getElementById('pan-phone').value.trim();
    const email = document.getElementById('pan-email').value.trim();
    
    if (!name || !dob || !phone || !email) {
      alert('Please fill out all required details.');
      return false;
    }
    if (!/^\d{10}$/.test(phone)) {
      alert('Please enter a valid 10-digit mobile number.');
      return false;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      alert('Please enter a valid email address.');
      return false;
    }
  } else if (step === 2) {
    const poi = document.getElementById('pan-doc-id').value;
    const poa = document.getElementById('pan-doc-addr').value;
    const podob = document.getElementById('pan-doc-dob').value;

    if (!poi || !poa || !podob) {
      alert('Please select all required supporting documents.');
      return false;
    }
  }
  return true;
}

function populatePanReview() {
  const getSelectedText = (id) => {
    const select = document.getElementById(id);
    return select.options[select.selectedIndex].text;
  };

  const category = getSelectedText('pan-app-type');
  const name = document.getElementById('pan-name').value;
  const dob = document.getElementById('pan-dob').value;
  const phone = document.getElementById('pan-phone').value;
  const email = document.getElementById('pan-email').value;
  const father = document.getElementById('pan-father').value || 'Not Provided';
  
  const docId = getSelectedText('pan-doc-id');
  const docAddr = getSelectedText('pan-doc-addr');
  const docDob = getSelectedText('pan-doc-dob');

  document.getElementById('rev-category').textContent = category;
  document.getElementById('rev-name').textContent = name;
  document.getElementById('rev-dob').textContent = formatDate(dob);
  document.getElementById('rev-contact').textContent = `${phone} | ${email}`;
  document.getElementById('rev-father').textContent = father;
  document.getElementById('rev-docs').textContent = `${docId} (ID), ${docAddr} (Addr), ${docDob} (DOB)`;
}

function submitPanForm() {
  const submitBtn = document.getElementById('submitPanBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Recording Pre-Registration...';

  setTimeout(() => {
    const tokenId = 'INF-PAN-' + Math.floor(100 + Math.random() * 900);
    const dateStr = new Date().toLocaleDateString('en-IN');
    const name = document.getElementById('pan-name').value;
    const sel = document.getElementById('pan-app-type');
    const type = sel.options[sel.selectedIndex].text.split('-')[0].trim();

    // Populate Receipt Ticket
    document.getElementById('tk-pan-id').textContent = tokenId;
    document.getElementById('tk-pan-date').textContent = dateStr;
    document.getElementById('tk-pan-name').textContent = name;
    document.getElementById('tk-pan-type').textContent = type;

    submitBtn.disabled = false;
    submitBtn.textContent = 'Confirm & Generate Token';

    setPanStep(4);

    // Auto-inject item into main fee estimator
    addInvoiceEstimateItem(tokenId, `PAN Application Service (${tokenId})`, 250);
  }, 1000);
}

function resetPanForm() {
  document.getElementById('pan-name').value = '';
  document.getElementById('pan-dob').value = '';
  document.getElementById('pan-phone').value = '';
  document.getElementById('pan-email').value = '';
  document.getElementById('pan-father').value = '';
  document.getElementById('pan-doc-id').value = '';
  document.getElementById('pan-doc-addr').value = '';
  document.getElementById('pan-doc-dob').value = '';

  setPanStep(1);
}

// ==========================================================================
// 3. AADHAAR SERVICES LOGIC
// ==========================================================================
function initAadhaarHelper() {}

function updateAadhaarHelper() {
  const checkboxes = document.querySelectorAll('input[name="aadhaar-update"]:checked');
  const outputBox = document.getElementById('aadhaar-helper-output');
  const docList = document.getElementById('aadhaar-helper-doclist');
  const uidaiFeeDisp = document.getElementById('aadhaar-uidai-fee');
  const totalFeeDisp = document.getElementById('aadhaar-total-fee');

  if (checkboxes.length === 0) {
    outputBox.classList.add('hidden');
    return;
  }

  outputBox.classList.remove('hidden');
  docList.innerHTML = '';

  let uidaiFee = 0;
  const docs = new Set();
  const notes = new Set();

  checkboxes.forEach(cb => {
    if (cb.value === 'address') {
      uidaiFee += 50;
      docs.add('Proof of Address (POA): Utility Bill, Bank Statement/Passbook, or Rent Deed.');
      notes.add('Requires OTP sent to mobile linked with Aadhaar.');
    }
    if (cb.value === 'mobile') {
      uidaiFee += 50;
      docs.add('No physical documents needed.');
      notes.add('Mobile linking requires direct physical fingerprint validation at official center. We pre-fill templates.');
    }
    if (cb.value === 'demographics') {
      uidaiFee += 50;
      docs.add('Proof of Identity (POI): Birth Certificate, SSC Matriculation Marksheet, Passport, or PAN card.');
      notes.add('For correcting spelling anomalies or genders.');
    }
    if (cb.value === 'pvc') {
      uidaiFee += 50;
      docs.add('E-Aadhaar PDF copy (or Aadhaar number with active OTP).');
      notes.add('We provide premium thick plastic PVC printout with holographic overlays.');
    }
  });

  // Render lists
  docs.forEach(doc => {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${doc}</strong>`;
    docList.appendChild(li);
  });

  notes.forEach(note => {
    const li = document.createElement('li');
    li.textContent = note;
    li.style.color = 'var(--text-muted)';
    docList.appendChild(li);
  });

  const totalFee = 250 + uidaiFee; // Flat ₹250 service + official fee
  uidaiFeeDisp.textContent = `₹${uidaiFee.toFixed(2)}`;
  totalFeeDisp.textContent = `₹${totalFee.toFixed(2)}`;
}

function generateAadhaarHelpToken() {
  const tokenId = 'INF-ADH-' + Math.floor(100 + Math.random() * 900);
  const selectedTiles = Array.from(document.querySelectorAll('input[name="aadhaar-update"]:checked')).map(cb => cb.parentNode.querySelector('.tile-title').textContent);
  const feeStr = document.getElementById('aadhaar-total-fee').textContent;
  const fee = parseInt(feeStr.replace('₹', ''));

  alert(`Assistance Token Created: ${tokenId}\nServices Configured: ${selectedTiles.join(', ')}\nTotal Estimated Charge: ₹${fee}\n\nPre-registration logged. Walk in anytime to verify.`);
  
  addInvoiceEstimateItem(tokenId, `Aadhaar Assistance Setup (${tokenId})`, fee);
  
  // Reset checklist
  document.querySelectorAll('input[name="aadhaar-update"]').forEach(cb => cb.checked = false);
  updateAadhaarHelper();
}

// ==========================================================================

// 5. WEBSITE ORDER SYSTEM
// ==========================================================================
function initWebsiteOrder() {
  calculateWebPrice();
}

function calculateWebPrice() {
  const type = document.getElementById('web-type').value;
  const checkboxes = document.querySelectorAll('input[name="web-addon"]:checked');

  const base = WEB_PRICING.types[type] || 7999;
  let addonsSum = 0;

  checkboxes.forEach(cb => {
    const val = cb.value;
    const price = WEB_PRICING.addons[val] || 0;
    addonsSum += price;
  });

  const total = base + addonsSum;

  // Update State
  state.webOrder.type = type;
  state.webOrder.basePrice = base;
  state.webOrder.addonsPrice = addonsSum;
  state.webOrder.totalPrice = total;
  state.webOrder.addons = Array.from(checkboxes).map(cb => cb.value);

  // Update UI elements
  document.getElementById('web-plan-cost').textContent = `₹${base.toLocaleString('en-IN')}.00`;
  document.getElementById('web-addons-cost').textContent = `₹${addonsSum.toLocaleString('en-IN')}.00`;
  document.getElementById('web-calc-total').textContent = `₹${total.toLocaleString('en-IN')}.00`;
}

function generateWebOrderTicket() {
  const name = document.getElementById('web-name').value.trim();
  const contact = document.getElementById('web-contact').value.trim();
  const desc = document.getElementById('web-desc').value.trim();

  if (!name || !contact) {
    alert('Please enter your Name/Business Name and Contact Number.');
    return;
  }
  if (!/^\d{10}$/.test(contact)) {
    alert('Please enter a valid 10-digit mobile number.');
    return;
  }

  state.webOrder.name = name;
  state.webOrder.contact = contact;
  state.webOrder.desc = desc;

  const orderId = 'INF-WEB-' + Math.floor(100 + Math.random() * 900);
  state.webOrder.token = orderId;

  // Reveal Ticket elements
  document.getElementById('web-ticket-empty').classList.add('hidden');
  document.getElementById('web-ticket').classList.remove('hidden');
  document.getElementById('web-ticket-actions').classList.remove('hidden');

  // Fill Ticket info
  document.getElementById('tk-web-ref').textContent = orderId;
  document.getElementById('tk-web-client').textContent = name;
  
  const typeSelect = document.getElementById('web-type');
  const planName = typeSelect.options[typeSelect.selectedIndex].text.split('(')[0].trim();
  document.getElementById('tk-web-plan').textContent = planName;
  document.getElementById('tk-web-cost').textContent = `₹${state.webOrder.totalPrice.toLocaleString('en-IN')}.00`;

  // Get addon names
  const addonsSelected = Array.from(document.querySelectorAll('input[name="web-addon"]:checked')).map(cb => cb.parentNode.querySelector('.title').textContent);
  document.getElementById('tk-web-addons').textContent = addonsSelected.length > 0 ? addonsSelected.join(', ') : 'None selected';

  // Sync to Invoice Calculator
  addInvoiceEstimateItem(orderId, `${planName} Order (${orderId})`, state.webOrder.totalPrice);
}

// Order redirect to Founder Harshit Kumar's WhatsApp
function sendWebOrderWhatsApp() {
  const name = document.getElementById('web-name').value.trim();
  const contact = document.getElementById('web-contact').value.trim();
  const desc = document.getElementById('web-desc').value.trim();

  if (!name || !contact) {
    alert('Please enter your Name and Contact details first to generate WhatsApp message.');
    return;
  }

  const typeSelect = document.getElementById('web-type');
  const planName = typeSelect.options[typeSelect.selectedIndex].text.split('(')[0].trim();
  
  const addonsSelected = Array.from(document.querySelectorAll('input[name="web-addon"]:checked')).map(cb => cb.parentNode.querySelector('.title').textContent);
  
  const tokenCode = state.webOrder.token || 'INF-WEB-NEW';

  // Construct message
  const msg = `Hello Harshit Kumar, I would like to order a Website from Infinity IT Hub.
---------------------------------------
Order Reference: ${tokenCode}
Client/Business: ${name}
Client Contact: ${contact}
Web Plan: ${planName}
Estimated Pricing: ₹${state.webOrder.totalPrice.toLocaleString('en-IN')}
Description/Scope: ${desc ? desc : 'Standard requirements.'}
Add-ons Selected: ${addonsSelected.length > 0 ? addonsSelected.join(', ') : 'None'}
---------------------------------------
Please contact me to discuss. Thank you!`;

  const url = `https://wa.me/918084454665?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}

// ==========================================================================
// 6. GENERAL ESTIMATE & INVOICE CALCULATOR
// ==========================================================================
function initCalculator() {
  document.getElementById('invoice-date').textContent = `Date: ${new Date().toLocaleDateString('en-IN')}`;
}

function calculateFullInvoice() {
  const checkedBoxes = document.querySelectorAll('input[name="calc-service"]:checked');
  const emptyState = document.getElementById('invoice-empty');
  const container = document.getElementById('invoice-container');
  const actions = document.getElementById('invoice-actions');
  const tbody = document.getElementById('invoice-tbody');

  if (checkedBoxes.length === 0 && state.activeInvoices.length === 0) {
    emptyState.classList.remove('hidden');
    container.classList.add('hidden');
    actions.classList.add('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  container.classList.remove('hidden');
  actions.classList.remove('hidden');

  tbody.innerHTML = '';
  let subtotal = 0;

  // 1. Render manual checklist selections
  checkedBoxes.forEach(cb => {
    const val = cb.value;
    const price = parseFloat(cb.getAttribute('data-price'));
    const title = cb.parentNode.querySelector('.title').textContent;
    const qty = 1;
    const itemTotal = price * qty;
    subtotal += itemTotal;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${title}</td>
      <td>₹${price.toLocaleString('en-IN')}.00</td>
      <td style="text-align:center;">${qty}</td>
      <td style="text-align:right;">₹${itemTotal.toLocaleString('en-IN')}.00</td>
    `;
    tbody.appendChild(tr);
  });

  // 2. Render dynamic pre-registration ticket orders
  state.activeInvoices.forEach(item => {
    const itemTotal = item.price * item.qty;
    subtotal += itemTotal;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.title}</td>
      <td>₹${item.price.toLocaleString('en-IN')}.00</td>
      <td style="text-align:center;">
        <input type="number" class="qty-input" min="1" value="${item.qty}" onchange="updateInvoiceQty('${item.id}', this.value)">
      </td>
      <td style="text-align:right;">₹${itemTotal.toLocaleString('en-IN')}.00</td>
    `;
    tbody.appendChild(tr);
  });

  // 3. Tax calculations (18%)
  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  document.getElementById('inv-subtotal').textContent = `₹${subtotal.toLocaleString('en-IN')}.00`;
  document.getElementById('inv-tax').textContent = `₹${tax.toLocaleString('en-IN')}.00`;
  document.getElementById('inv-total').textContent = `₹${total.toLocaleString('en-IN')}.00`;
}

function addInvoiceEstimateItem(id, title, price) {
  // Check duplicates
  const match = state.activeInvoices.find(item => item.id === id);
  if (match) {
    match.qty++;
  } else {
    state.activeInvoices.push({ id, title, price, qty: 1 });
  }
  calculateFullInvoice();
}

function updateInvoiceQty(id, qty) {
  const match = state.activeInvoices.find(item => item.id === id);
  if (match) {
    match.qty = Math.max(1, parseInt(qty) || 1);
    calculateFullInvoice();
  }
}

function sendInvoiceToWhatsapp() {
  if (!state.activeInvoices || state.activeInvoices.length === 0) {
    alert('No items in the invoice to send.');
    return;
  }
  
  let msg = `*Infinity IT Hub - Invoice Estimate*\n\n`;
  let subtotal = 0;
  
  state.activeInvoices.forEach((item, index) => {
    const itemTotal = item.price * item.qty;
    subtotal += itemTotal;
    msg += `${index + 1}. ${item.title}\n   Qty: ${item.qty} x ₹${item.price} = ₹${itemTotal}\n\n`;
  });
  
  const tax = subtotal * 0.18;
  const total = subtotal + tax;
  
  msg += `*Subtotal:* ₹${subtotal.toLocaleString('en-IN')}.00\n`;
  msg += `*GST (18%):* ₹${tax.toLocaleString('en-IN')}.00\n`;
  msg += `*Total Estimated:* ₹${total.toLocaleString('en-IN')}.00\n\n`;
  msg += `Please process this order.`;
  
  const whatsappUrl = `https://wa.me/918084454665?text=${encodeURIComponent(msg)}`;
  window.open(whatsappUrl, '_blank');
}

// ==========================================================================
// 7. MOCK IT SUPPORT WIDGET (Chatbot)
// ==========================================================================
function initChatWidget() {
  const toggleBtn = document.getElementById('chatToggleBtn');
  const chatWindow = document.getElementById('chatWindow');
  const closeBtn = document.getElementById('chatCloseBtn');
  const sendBtn = document.getElementById('chatSendBtn');
  const input = document.getElementById('chatInput');
  const badge = toggleBtn.querySelector('.chat-badge');

  toggleBtn.addEventListener('click', () => {
    chatWindow.classList.toggle('hidden');
    badge.classList.add('hidden');
  });

  closeBtn.addEventListener('click', () => {
    chatWindow.classList.add('hidden');
  });

  sendBtn.addEventListener('click', sendMsg);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMsg();
  });
}

function sendMsg() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;

  appendChatMsg(text, 'sent');
  input.value = '';

  setTimeout(() => {
    const reply = getBotReply(text);
    appendChatMsg(reply, 'received');
  }, 900);
}

function appendChatMsg(text, type) {
  const body = document.getElementById('chatBody');
  const msg = document.createElement('div');
  msg.className = `chat-msg ${type}`;
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  msg.innerHTML = `
    <p>${text}</p>
    <span class="time">${now}</span>
  `;

  body.appendChild(msg);
  body.scrollTop = body.scrollHeight;
}

function getBotReply(msg) {
  const query = msg.toLowerCase();

  if (query.includes('owner') || query.includes('harshit') || query.includes('founder') || query.includes('name')) {
    return 'Infinity IT Hub is owned and managed by Harshit Kumar. He supervises all custom web design orders and digital application workflows.';
  }
  if (query.includes('timing') || query.includes('hour') || query.includes('open') || query.includes('time')) {
    return 'We are open 24x7! We work day and night, 365 days a year, to assist you with PAN cards, website orders, and print jobs.';
  }
  if (query.includes('location') || query.includes('place') || query.includes('address') || query.includes('where')) {
    return 'Our center is located at Mateya Khas, Kuchaikote (Gopalganj, Bihar). You can click the Google Maps button in the Contact tab to navigate directly!';
  }
  if (query.includes('website') || query.includes('web') || query.includes('portfolio') || query.includes('dev')) {
    return 'We design custom responsive websites! Plan details: Portfolio (₹2,999), Landing page (₹3,999), Business Dynamic (₹7,999), E-Commerce (₹14,999). Try configuring one in the "Order Website" tab!';
  }

  if (query.includes('pan') || query.includes('tax')) {
    return 'We process new PAN card forms, correct existing details, and issue duplicate reprints. Service charge is a flat ₹250.';
  }
  if (query.includes('aadhaar')) {
    return 'We help check documents and pre-register updates for Aadhaar address change, mobile updates, demographics, and PVC plastic printing. Service fee is a flat ₹250.';
  }
  if (query.includes('price') || query.includes('charge') || query.includes('fee')) {
    return 'We maintain transparent pricing. PAN and Aadhaar assistance have a flat service fee of ₹250. Black and White laser prints are ₹2/page, color prints are ₹10/page. Use our "Fee Estimator" tab for itemized calculations.';
  }
  if (query.includes('contact') || query.includes('number') || query.includes('phone') || query.includes('whatsapp')) {
    return 'You can contact the owner, Harshit Kumar, directly at +91 8084454665 or send order inquiries via the click-to-WhatsApp redirect in the Order Website portal.';
  }
  
  return 'Thank you for reaching out! We handle digital services including Aadhaar, PAN cards, bill payments, money transfers, typing, and Web development. How can I help you today?';
}

// Helpers
function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

// Printable ticket downloader mockup
function downloadReceipt(elementId) {
  const element = document.getElementById(elementId);
  if (!element) return;
  
  const content = element.outerHTML;
  const style = `
    <style>
      body { background: white; color: black; font-family: 'Outfit', sans-serif; padding: 20px; }
      .token-ticket { border: 2px solid #000; border-radius: 8px; width: 420px; margin: 0 auto; padding: 20px; box-shadow: none; }
      .ticket-header { text-align: center; border-bottom: 2px dashed #000; margin-bottom: 15px; padding-bottom: 10px; background: #000; color: #fff; padding: 10px; }
      .ticket-header h4 { font-size: 18px; margin: 0; }
      .ticket-header p { font-size: 11px; margin: 5px 0 0 0; }
      .ticket-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 15px; }
      .t-label { font-size: 9px; color: #555; text-transform: uppercase; font-weight: 700; }
      .t-value { font-weight: bold; font-size: 13px; color: #000; }
      .ticket-status { border: 1px solid #000; padding: 8px; display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 10px; }
      .mock-barcode { height: 35px; background: repeating-linear-gradient(90deg, #000, #000 2px, transparent 2px, transparent 5px); }
      .mock-qr { width: 80px; height: 80px; border: 2px solid #000; margin: 10px auto; background: repeating-linear-gradient(45deg, #000, #000 3px, #fff 3px, #fff 6px); }
      .barcode-text { text-align: center; font-size: 10px; letter-spacing: 2px; }
      .specs-summary-list { border: 1px solid #000; padding: 8px; font-size: 11px; margin-bottom: 10px; }
    </style>
  `;
  
  const w = window.open('', '_blank');
  w.document.write('<html><head><title>Infinity Hub Ticket</title>' + style + '</head><body>');
  w.document.write(content);
  w.document.write('</body></html>');
  w.document.close();
  
  setTimeout(() => {
    w.print();
  }, 400);
}

// ==========================================================================
// 8. SERVICE REQUEST MODALS — All 10 Services with Gmail Integration
// ==========================================================================

// Track which service modal is open
state.activeService = null;

// Emoji / icon map per service type
const SVC_META = {
  payment:     { emoji: '💳', title: 'Online Payment Request',     subtitle: 'Mobile/DTH recharge, bills, FASTag & bank payments' },
  money:       { emoji: '💸', title: 'Money Transfer Request',      subtitle: 'AEPS, DMT, account transfer & micro ATM services' },
  documents:   { emoji: '🖨️', title: 'Document Services Request',   subtitle: 'Printing, xerox, scanning, lamination & binding' },
  ticket:      { emoji: '🎫', title: 'Ticket Booking Request',      subtitle: 'Train, flight, bus, hotel & holiday packages' },
  insurance:   { emoji: '🛡️', title: 'Insurance Services Request',  subtitle: 'Life, health, motor & accident insurance plans' },
  government:  { emoji: '🏛️', title: 'Government Services Request', subtitle: 'Exam forms, schemes, Ration Card, Voter ID & more' },
  ekyc:        { emoji: '✅', title: 'E-KYC Services Request',      subtitle: 'Aadhaar e-KYC, banking KYC, DSC & biometric' },
  certificate: { emoji: '📜', title: 'Certificate Services Request', subtitle: 'Caste, income, domicile, birth, marriage & more' },
  typing:      { emoji: '⌨️', title: 'Typing Services Request',     subtitle: 'English/Hindi typing, resume, data entry & drafts' },
  digital:     { emoji: '💻', title: 'Digital Assistance Request',  subtitle: 'Email, PDF, scan, file conversion & tech support' }
};

// Build form HTML per service type
function buildSvcFormHTML(type) {
  const fmtDate = new Date().toLocaleDateString('en-IN');

  const common = `
    <div class="form-grid">
      <div class="form-group full">
        <div class="form-section-title">Your Contact Information</div>
      </div>
      <div class="form-group">
        <label for="sf-name">Full Name *</label>
        <input type="text" id="sf-name" placeholder="e.g. Rohit Kumar" required>
      </div>
      <div class="form-group">
        <label for="sf-phone">Mobile Number *</label>
        <input type="tel" id="sf-phone" placeholder="10-digit mobile" maxlength="10" required>
      </div>
  `;

  const maps = {
    payment: `
      ${common}
      <div class="form-group full">
        <div class="form-section-title">Payment Details</div>
      </div>
      <div class="form-group full">
        <label for="sf-pay-type">Payment Type *</label>
        <select id="sf-pay-type" required>
          <option value="">-- Select Payment Type --</option>
          <option>Mobile Recharge</option>
          <option>DTH Recharge</option>
          <option>Electricity Bill</option>
          <option>Water Bill</option>
          <option>Gas Bill</option>
          <option>FASTag Recharge</option>
          <option>FASTag New</option>
          <option>Bank Transfer</option>
          <option>Pension Payment</option>
          <option>Other</option>
        </select>
      </div>
      <div class="form-group">
        <label for="sf-pay-num">Mobile / Account / Consumer No. *</label>
        <input type="text" id="sf-pay-num" placeholder="Number to recharge / pay" required>
      </div>
      <div class="form-group">
        <label for="sf-pay-amount">Amount (₹) *</label>
        <input type="number" id="sf-pay-amount" placeholder="e.g. 199" min="1" required>
      </div>
      <div class="form-group">
        <label for="sf-pay-operator">Operator / Provider</label>
        <input type="text" id="sf-pay-operator" placeholder="e.g. Jio, BSNL, Tata Power">
      </div>
      <div class="form-group">
        <label for="sf-pay-notes">Additional Notes</label>
        <input type="text" id="sf-pay-notes" placeholder="Any special instructions">
      </div>
    </div>
    `,

    money: `
      ${common}
      <div class="form-group full">
        <div class="form-section-title">Transfer Details</div>
      </div>
      <div class="form-group full">
        <label for="sf-mon-type">Transfer Type *</label>
        <select id="sf-mon-type" required>
          <option value="">-- Select Transfer Type --</option>
          <option>AEPS (Aadhaar Enabled Payment - Cash Out)</option>
          <option>DMT (Domestic Money Transfer)</option>
          <option>Account to Account Transfer</option>
          <option>Micro ATM Balance Check</option>
          <option>Micro ATM Cash Withdrawal</option>
        </select>
      </div>
      <div class="form-group">
        <label for="sf-mon-amount">Amount (₹) *</label>
        <input type="number" id="sf-mon-amount" placeholder="Transfer amount" min="1" required>
      </div>
      <div class="form-group">
        <label for="sf-mon-rec-name">Recipient Full Name</label>
        <input type="text" id="sf-mon-rec-name" placeholder="Name of receiver">
      </div>
      <div class="form-group">
        <label for="sf-mon-acc">Recipient Account Number</label>
        <input type="text" id="sf-mon-acc" placeholder="Bank account number">
      </div>
      <div class="form-group">
        <label for="sf-mon-ifsc">IFSC Code</label>
        <input type="text" id="sf-mon-ifsc" placeholder="e.g. SBIN0001234" maxlength="11">
      </div>
      <div class="form-group">
        <label for="sf-mon-bank">Bank Name</label>
        <input type="text" id="sf-mon-bank" placeholder="e.g. SBI, PNB">
      </div>
    </div>
    `,

    documents: `
      ${common}
      <div class="form-group full">
        <div class="form-section-title">Document Work Required</div>
      </div>
      <div class="form-group full">
        <label>Select Services Needed *</label>
        <div class="svc-check-group">
          <label class="svc-check-label"><input type="checkbox" name="doc-svc" value="B&W Printing"> B&amp;W Printing</label>
          <label class="svc-check-label"><input type="checkbox" name="doc-svc" value="Color Printing"> Color Printing</label>
          <label class="svc-check-label"><input type="checkbox" name="doc-svc" value="Xerox / Photocopy"> Xerox/Photocopy</label>
          <label class="svc-check-label"><input type="checkbox" name="doc-svc" value="Scanning"> Scanning</label>
          <label class="svc-check-label"><input type="checkbox" name="doc-svc" value="Lamination"> Lamination</label>
          <label class="svc-check-label"><input type="checkbox" name="doc-svc" value="Spiral Binding"> Spiral Binding</label>
          <label class="svc-check-label"><input type="checkbox" name="doc-svc" value="Photo Prints"> Photo Prints</label>
          <label class="svc-check-label"><input type="checkbox" name="doc-svc" value="Passport Size Photos"> Passport Photos</label>
        </div>
      </div>
      <div class="form-group">
        <label for="sf-doc-qty">Number of Pages / Copies *</label>
        <input type="number" id="sf-doc-qty" placeholder="e.g. 10" min="1" required>
      </div>
      <div class="form-group">
        <label for="sf-doc-size">Paper Size</label>
        <select id="sf-doc-size">
          <option>A4 (Standard)</option>
          <option>A3</option>
          <option>Legal</option>
          <option>Letter</option>
          <option>4x6 Photo</option>
        </select>
      </div>
      <div class="form-group full">
        <label for="sf-doc-notes">Special Instructions</label>
        <textarea id="sf-doc-notes" placeholder="e.g. double-sided, stapled, specific layout..."></textarea>
      </div>
    </div>
    `,

    ticket: `
      ${common}
      <div class="form-group full">
        <div class="form-section-title">Travel / Booking Details</div>
      </div>
      <div class="form-group full">
        <label for="sf-tkt-type">Booking Type *</label>
        <select id="sf-tkt-type" required>
          <option value="">-- Select Type --</option>
          <option>IRCTC Train Ticket</option>
          <option>Flight Ticket (Domestic)</option>
          <option>Flight Ticket (International)</option>
          <option>Bus Ticket</option>
          <option>Cab / Taxi Booking</option>
          <option>Hotel Room</option>
          <option>Holiday Package</option>
        </select>
      </div>
      <div class="form-group">
        <label for="sf-tkt-from">From (Origin) *</label>
        <input type="text" id="sf-tkt-from" placeholder="e.g. Gorakhpur" required>
      </div>
      <div class="form-group">
        <label for="sf-tkt-to">To (Destination) *</label>
        <input type="text" id="sf-tkt-to" placeholder="e.g. New Delhi" required>
      </div>
      <div class="form-group">
        <label for="sf-tkt-date">Travel Date *</label>
        <input type="date" id="sf-tkt-date" required>
      </div>
      <div class="form-group">
        <label for="sf-tkt-pass">Number of Passengers</label>
        <input type="number" id="sf-tkt-pass" placeholder="e.g. 2" min="1">
      </div>
      <div class="form-group">
        <label for="sf-tkt-class">Class / Preference</label>
        <select id="sf-tkt-class">
          <option value="">-- Select Class --</option>
          <option>Sleeper (SL)</option>
          <option>3rd AC (3A)</option>
          <option>2nd AC (2A)</option>
          <option>1st AC (1A)</option>
          <option>AC Chair Car (CC)</option>
          <option>Economy (Air)</option>
          <option>Business (Air)</option>
          <option>No preference</option>
        </select>
      </div>
      <div class="form-group full">
        <label for="sf-tkt-names">Passenger Names &amp; Ages</label>
        <textarea id="sf-tkt-names" placeholder="e.g. Rohit Kumar (32), Priya Devi (28)..."></textarea>
      </div>
    </div>
    `,

    insurance: `
      ${common}
      <div class="form-group full">
        <div class="form-section-title">Insurance Details</div>
      </div>
      <div class="form-group full">
        <label for="sf-ins-type">Insurance Type *</label>
        <select id="sf-ins-type" required>
          <option value="">-- Select Type --</option>
          <option>Life Insurance (Term Plan)</option>
          <option>Health / Medical Insurance</option>
          <option>Two-Wheeler (Bike) Insurance</option>
          <option>Car / Four-Wheeler Insurance</option>
          <option>Commercial Vehicle Insurance</option>
          <option>Accident Insurance</option>
          <option>General Insurance</option>
          <option>Crop / Agriculture Insurance</option>
        </select>
      </div>
      <div class="form-group">
        <label for="sf-ins-dob">Date of Birth</label>
        <input type="date" id="sf-ins-dob">
      </div>
      <div class="form-group">
        <label for="sf-ins-cover">Sum Assured / Coverage (₹)</label>
        <input type="number" id="sf-ins-cover" placeholder="e.g. 500000">
      </div>
      <div class="form-group">
        <label for="sf-ins-vehicle">Vehicle Number (if applicable)</label>
        <input type="text" id="sf-ins-vehicle" placeholder="e.g. BR-01-AB-1234">
      </div>
      <div class="form-group">
        <label for="sf-ins-prev">Existing Policy / Company</label>
        <input type="text" id="sf-ins-prev" placeholder="e.g. LIC, HDFC, ICICI (if renewing)">
      </div>
      <div class="form-group full">
        <label for="sf-ins-notes">Additional Requirements</label>
        <textarea id="sf-ins-notes" placeholder="Any extra details or medical conditions to mention..."></textarea>
      </div>
    </div>
    `,

    government: `
      ${common}
      <div class="form-group full">
        <div class="form-section-title">Government Service Required</div>
      </div>
      <div class="form-group full">
        <label for="sf-gov-type">Service Type *</label>
        <select id="sf-gov-type" required>
          <option value="">-- Select Service --</option>
          <option>Government Exam Form Filling</option>
          <option>Scholarship Application</option>
          <option>Welfare Scheme Registration</option>
          <option>Ration Card (New / Correction)</option>
          <option>Voter ID Card (New / Correction)</option>
          <option>E-Shram Card Registration</option>
          <option>PM Kisan Samman Registration</option>
          <option>Pension Scheme Registration</option>
          <option>Pensioner Verification</option>
          <option>Labour Card Registration</option>
          <option>Ayushman Bharat / PMJAY</option>
          <option>Jan Dhan Account Opening</option>
          <option>Other Government Portal Service</option>
        </select>
      </div>
      <div class="form-group">
        <label for="sf-gov-aadhaar">Aadhaar Number</label>
        <input type="text" id="sf-gov-aadhaar" placeholder="12-digit Aadhaar" maxlength="12">
      </div>
      <div class="form-group">
        <label for="sf-gov-dob">Date of Birth</label>
        <input type="date" id="sf-gov-dob">
      </div>
      <div class="form-group full">
        <label for="sf-gov-address">Full Address</label>
        <textarea id="sf-gov-address" placeholder="Village, Post, Block, District, State, PIN..."></textarea>
      </div>
      <div class="form-group full">
        <label for="sf-gov-notes">Other Info / Documents Available</label>
        <textarea id="sf-gov-notes" placeholder="Mention which documents you have ready..."></textarea>
      </div>
    </div>
    `,

    ekyc: `
      ${common}
      <div class="form-group full">
        <div class="form-section-title">E-KYC Service Required</div>
      </div>
      <div class="form-group full">
        <label for="sf-ekyc-type">KYC Service Type *</label>
        <select id="sf-ekyc-type" required>
          <option value="">-- Select Service --</option>
          <option>Aadhaar e-KYC Verification (Online)</option>
          <option>Banking KYC Update</option>
          <option>Mobile SIM KYC</option>
          <option>Digital Signature Certificate (DSC) - New</option>
          <option>Digital Signature Certificate (DSC) - Renewal</option>
          <option>Biometric Device Registration</option>
          <option>UIDAI Biometric Lock / Unlock</option>
        </select>
      </div>
      <div class="form-group">
        <label for="sf-ekyc-aadhaar">Aadhaar Number *</label>
        <input type="text" id="sf-ekyc-aadhaar" placeholder="12-digit Aadhaar" maxlength="12" required>
      </div>
      <div class="form-group">
        <label for="sf-ekyc-bank">Bank Name (if banking KYC)</label>
        <input type="text" id="sf-ekyc-bank" placeholder="e.g. SBI, PNB, BOI">
      </div>
      <div class="form-group full">
        <label for="sf-ekyc-notes">Additional Details</label>
        <textarea id="sf-ekyc-notes" placeholder="Any other details relevant to your KYC request..."></textarea>
      </div>
    </div>
    `,

    certificate: `
      ${common}
      <div class="form-group full">
        <div class="form-section-title">Certificate Details</div>
      </div>
      <div class="form-group full">
        <label for="sf-cert-type">Certificate Type *</label>
        <select id="sf-cert-type" required>
          <option value="">-- Select Certificate --</option>
          <option>Caste Certificate (Jati Praman Patra)</option>
          <option>Income Certificate (Aay Praman Patra)</option>
          <option>Domicile / Residence Certificate (Nivas Praman)</option>
          <option>Birth Certificate</option>
          <option>Death Certificate</option>
          <option>Marriage Certificate</option>
          <option>Character Certificate</option>
          <option>OBC / SC / ST Certificate</option>
          <option>EWS Certificate</option>
          <option>Other Certificate</option>
        </select>
      </div>
      <div class="form-group">
        <label for="sf-cert-dob">Date of Birth</label>
        <input type="date" id="sf-cert-dob">
      </div>
      <div class="form-group">
        <label for="sf-cert-father">Father's Name</label>
        <input type="text" id="sf-cert-father" placeholder="Father's full name">
      </div>
      <div class="form-group">
        <label for="sf-cert-aadhaar">Aadhaar Number</label>
        <input type="text" id="sf-cert-aadhaar" placeholder="12-digit Aadhaar" maxlength="12">
      </div>
      <div class="form-group">
        <label for="sf-cert-purpose">Purpose / Use of Certificate</label>
        <input type="text" id="sf-cert-purpose" placeholder="e.g. for job, admission, scheme">
      </div>
      <div class="form-group full">
        <label for="sf-cert-address">Permanent Address</label>
        <textarea id="sf-cert-address" placeholder="Village, Post, Block, District, Pin..."></textarea>
      </div>
    </div>
    `,

    typing: `
      ${common}
      <div class="form-group full">
        <div class="form-section-title">Typing / Content Work Required</div>
      </div>
      <div class="form-group full">
        <label for="sf-type-work">Work Type *</label>
        <select id="sf-type-work" required>
          <option value="">-- Select Work Type --</option>
          <option>English Typing</option>
          <option>Hindi Typing (Krutidev / Unicode)</option>
          <option>Resume / CV Designing</option>
          <option>Cover Letter / Application Writing</option>
          <option>Affidavit / Legal Draft</option>
          <option>Data Entry (Offline)</option>
          <option>Data Entry (Online Portal)</option>
          <option>Form Filling (Custom)</option>
          <option>Notice / Invitation / Letter</option>
          <option>Table / Excel Data Preparation</option>
        </select>
      </div>
      <div class="form-group">
        <label for="sf-type-pages">Estimated Pages / Words</label>
        <input type="text" id="sf-type-pages" placeholder="e.g. 5 pages or 1000 words">
      </div>
      <div class="form-group">
        <label for="sf-type-lang">Language</label>
        <select id="sf-type-lang">
          <option>English</option>
          <option>Hindi</option>
          <option>Both English &amp; Hindi</option>
        </select>
      </div>
      <div class="form-group full">
        <label for="sf-type-desc">Description / Content Details *</label>
        <textarea id="sf-type-desc" placeholder="Describe exactly what you need typed or designed..." required></textarea>
      </div>
      <div class="form-group full">
        <label for="sf-type-deadline">Required By (Deadline)</label>
        <input type="date" id="sf-type-deadline">
      </div>
    </div>
    `,

    digital: `
      ${common}
      <div class="form-group full">
        <div class="form-section-title">Digital Assistance Required</div>
      </div>
      <div class="form-group full">
        <label for="sf-dig-type">Assistance Type *</label>
        <select id="sf-dig-type" required>
          <option value="">-- Select Type --</option>
          <option>Email Account Creation / Setup</option>
          <option>Email Sending / Forwarding Help</option>
          <option>PDF Merging</option>
          <option>PDF Compression / Resize</option>
          <option>PDF to Word / Image Conversion</option>
          <option>Image / Document Scanning</option>
          <option>WhatsApp Document Download &amp; Send</option>
          <option>File Format Conversion</option>
          <option>General Tech Support</option>
          <option>Other Digital Help</option>
        </select>
      </div>
      <div class="form-group full">
        <label for="sf-dig-desc">Describe Your Problem / Requirement *</label>
        <textarea id="sf-dig-desc" placeholder="Explain clearly what you need help with..." required></textarea>
      </div>
      <div class="form-group">
        <label for="sf-dig-urgency">Urgency</label>
        <select id="sf-dig-urgency">
          <option>Normal (within the day)</option>
          <option>Urgent (within 1-2 hours)</option>
          <option>Flexible (anytime)</option>
        </select>
      </div>
      <div class="form-group">
        <label for="sf-dig-device">Your Device (if relevant)</label>
        <input type="text" id="sf-dig-device" placeholder="e.g. Android phone, Laptop">
      </div>
    </div>
    `
  };

  return maps[type] || '';
}

// Collect all form field values and build an email body
function collectSvcFormData(type) {
  const get = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
  const name    = get('sf-name');
  const phone   = get('sf-phone');

  let lines = [
    `SERVICE TYPE : ${SVC_META[type].title}`,
    `DATE         : ${new Date().toLocaleDateString('en-IN', {day:'2-digit',month:'long',year:'numeric'})}`,
    ``,
    `--- CUSTOMER CONTACT ---`,
    `Full Name    : ${name}`,
    `Mobile No.   : ${phone}`,
    ``
  ];

  const serviceLines = {
    payment: () => {
      lines.push(`--- PAYMENT DETAILS ---`);
      lines.push(`Payment Type : ${get('sf-pay-type')}`);
      lines.push(`Account/No.  : ${get('sf-pay-num')}`);
      lines.push(`Amount       : ₹${get('sf-pay-amount')}`);
      lines.push(`Operator     : ${get('sf-pay-operator') || 'Not specified'}`);
      lines.push(`Notes        : ${get('sf-pay-notes') || 'None'}`);
    },
    money: () => {
      lines.push(`--- TRANSFER DETAILS ---`);
      lines.push(`Transfer Type: ${get('sf-mon-type')}`);
      lines.push(`Amount       : ₹${get('sf-mon-amount')}`);
      lines.push(`Recipient    : ${get('sf-mon-rec-name') || 'Not provided'}`);
      lines.push(`Account No.  : ${get('sf-mon-acc') || 'Not provided'}`);
      lines.push(`IFSC Code    : ${get('sf-mon-ifsc') || 'Not provided'}`);
      lines.push(`Bank Name    : ${get('sf-mon-bank') || 'Not provided'}`);
    },
    documents: () => {
      const checked = [...document.querySelectorAll('input[name="doc-svc"]:checked')].map(c => c.value).join(', ');
      lines.push(`--- DOCUMENT WORK ---`);
      lines.push(`Services     : ${checked || 'Not selected'}`);
      lines.push(`Qty/Pages    : ${get('sf-doc-qty')}`);
      lines.push(`Paper Size   : ${get('sf-doc-size') || 'A4'}`);
      lines.push(`Instructions : ${get('sf-doc-notes') || 'None'}`);
    },
    ticket: () => {
      lines.push(`--- TRAVEL DETAILS ---`);
      lines.push(`Booking Type : ${get('sf-tkt-type')}`);
      lines.push(`From         : ${get('sf-tkt-from')}`);
      lines.push(`To           : ${get('sf-tkt-to')}`);
      lines.push(`Travel Date  : ${get('sf-tkt-date')}`);
      lines.push(`Passengers   : ${get('sf-tkt-pass') || 'Not specified'}`);
      lines.push(`Class        : ${get('sf-tkt-class') || 'No preference'}`);
      lines.push(`Names/Ages   : ${get('sf-tkt-names') || 'Not provided'}`);
    },
    insurance: () => {
      lines.push(`--- INSURANCE DETAILS ---`);
      lines.push(`Insurance    : ${get('sf-ins-type')}`);
      lines.push(`Date of Birth: ${get('sf-ins-dob') || 'Not provided'}`);
      lines.push(`Coverage     : ₹${get('sf-ins-cover') || 'Not specified'}`);
      lines.push(`Vehicle No.  : ${get('sf-ins-vehicle') || 'N/A'}`);
      lines.push(`Prev. Policy : ${get('sf-ins-prev') || 'None / New'}`);
      lines.push(`Requirements : ${get('sf-ins-notes') || 'None'}`);
    },
    government: () => {
      lines.push(`--- GOVERNMENT SERVICE ---`);
      lines.push(`Service      : ${get('sf-gov-type')}`);
      lines.push(`Aadhaar No.  : ${get('sf-gov-aadhaar') || 'Not provided'}`);
      lines.push(`Date of Birth: ${get('sf-gov-dob') || 'Not provided'}`);
      lines.push(`Address      : ${get('sf-gov-address') || 'Not provided'}`);
      lines.push(`Other Info   : ${get('sf-gov-notes') || 'None'}`);
    },
    ekyc: () => {
      lines.push(`--- E-KYC DETAILS ---`);
      lines.push(`KYC Type     : ${get('sf-ekyc-type')}`);
      lines.push(`Aadhaar No.  : ${get('sf-ekyc-aadhaar')}`);
      lines.push(`Bank Name    : ${get('sf-ekyc-bank') || 'N/A'}`);
      lines.push(`Details      : ${get('sf-ekyc-notes') || 'None'}`);
    },
    certificate: () => {
      lines.push(`--- CERTIFICATE DETAILS ---`);
      lines.push(`Certificate  : ${get('sf-cert-type')}`);
      lines.push(`Date of Birth: ${get('sf-cert-dob') || 'Not provided'}`);
      lines.push(`Father's Name: ${get('sf-cert-father') || 'Not provided'}`);
      lines.push(`Aadhaar No.  : ${get('sf-cert-aadhaar') || 'Not provided'}`);
      lines.push(`Purpose      : ${get('sf-cert-purpose') || 'Not specified'}`);
      lines.push(`Address      : ${get('sf-cert-address') || 'Not provided'}`);
    },
    typing: () => {
      lines.push(`--- TYPING WORK DETAILS ---`);
      lines.push(`Work Type    : ${get('sf-type-work')}`);
      lines.push(`Pages/Words  : ${get('sf-type-pages') || 'Not specified'}`);
      lines.push(`Language     : ${get('sf-type-lang') || 'English'}`);
      lines.push(`Description  : ${get('sf-type-desc')}`);
      lines.push(`Deadline     : ${get('sf-type-deadline') || 'Flexible'}`);
    },
    digital: () => {
      lines.push(`--- DIGITAL ASSISTANCE ---`);
      lines.push(`Type         : ${get('sf-dig-type')}`);
      lines.push(`Description  : ${get('sf-dig-desc')}`);
      lines.push(`Urgency      : ${get('sf-dig-urgency') || 'Normal'}`);
      lines.push(`Device       : ${get('sf-dig-device') || 'Not specified'}`);
    }
  };

  if (serviceLines[type]) serviceLines[type]();

  lines.push(``);
  lines.push(`--- SENT FROM WEBSITE ---`);
  lines.push(`Infinity IT Hub | infinity-it-hub.local`);
  lines.push(`Owner: Harshit Kumar | +91 8084454665`);

  return { name, phone, body: lines.join('\n') };
}

// Validate required fields
function validateSvcForm() {
  let valid = true;
  const fields = document.querySelectorAll('#svcForm input[required], #svcForm select[required], #svcForm textarea[required]');
  fields.forEach(f => {
    f.classList.remove('error');
    if (!f.value.trim()) {
      f.classList.add('error');
      valid = false;
    }
  });
  return valid;
}

// Open a specific service modal
function openServiceModal(type) {
  const meta = SVC_META[type];
  if (!meta) return;

  state.activeService = type;

  // Set header
  document.getElementById('svcModalTitle').textContent = meta.title;
  document.getElementById('svcModalSubtitle').textContent = meta.subtitle;
  document.getElementById('svcModalIcon').textContent = meta.emoji;

  // Build form
  document.getElementById('svcFormFields').innerHTML = buildSvcFormHTML(type);

  // Reset success banner
  document.getElementById('svcSuccessBanner').classList.add('hidden');
  document.getElementById('svcSubmitBtn').disabled = false;
  document.getElementById('svcSubmitBtn').textContent = 'Send via Gmail ✉';
  const smsBtn = document.getElementById('svcSMSBtn');
  if (smsBtn) {
    smsBtn.disabled = false;
    smsBtn.textContent = 'Send via SMS 💬';
  }
  const noteText = document.getElementById('svcFormNoteText');
  if (noteText) {
    noteText.innerHTML = 'Send details to Harshit Kumar via Gmail or directly as a phone SMS.';
  }

  // Show modal
  document.getElementById('svcModalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

// Close modal
function closeSvcModal() {
  document.getElementById('svcModalOverlay').classList.remove('open');
  document.body.style.overflow = '';
  state.activeService = null;
}

// Close on overlay background click
function closeSvcModalOnBg(e) {
  if (e.target === document.getElementById('svcModalOverlay')) {
    closeSvcModal();
  }
}

// Handle form submission natively through Formsubmit
function handleFormSubmit(e) {
  if (!validateSvcForm()) {
    e.preventDefault();
    // Shake effect on button
    const btn = document.getElementById('svcSubmitBtn');
    btn.style.animation = 'none';
    btn.offsetHeight; // reflow
    btn.style.background = 'var(--danger)';
    setTimeout(() => { btn.style.background = ''; }, 800);
    return false;
  }

  const type = state.activeService;
  // Populate the hidden input with the service type for the email subject
  const typeInput = document.getElementById('fsServiceType');
  if (typeInput) {
    typeInput.value = SVC_META[type].title;
  }

  // Change button text to indicate loading
  const btn = document.getElementById('svcSubmitBtn');
  btn.innerHTML = 'Sending...';
  btn.style.opacity = '0.8';

  // We return true to let the browser natively submit the form to action URL
  return true;
}

// ESC key closes modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSvcModal();
});

