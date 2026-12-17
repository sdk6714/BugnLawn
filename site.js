'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const expanded = button => button.getAttribute('aria-expanded') === 'true';
const setExpanded = (button, value) => button.setAttribute('aria-expanded', String(value));

// Keep the narrow-screen navigation and the services dropdown in sync.
const menu = $('#nav');
const hamburger = $('#hamburger');
const browse = $('#browse');

function setDropdown(open) {
  setExpanded(browse, open);
  $('#service-links').hidden = !open;
}

function setMenu(open) {
  setExpanded(hamburger, open);
  hamburger.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  menu.classList.toggle('is-open', open);
  if (!open) setDropdown(false);
}

hamburger.addEventListener('click', () => setMenu(!expanded(hamburger)));
browse.addEventListener('click', () => setDropdown(!expanded(browse)));
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && !hamburger.contains(event.target)) setMenu(false);
  if (event.target.closest('#nav a')) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.header')) setMenu(false);
  if (!event.target.closest('.nav-services')) setDropdown(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (expanded(browse)) {
    setDropdown(false);
    browse.focus();
  } else if (expanded(hamburger)) {
    setMenu(false);
    hamburger.focus();
  }
});
window.matchMedia('(max-width: 900px)').addEventListener('change', () => setMenu(false));

// Service categories are independently expandable.
const categories = all('.explore');
const showAll = $('.show-all');
function toggleCategory(button, open) {
  setExpanded(button, open);
  $('#' + button.getAttribute('aria-controls')).hidden = !open;
  $('span', button).textContent = open ? 'Hide services' : 'Explore services';
  const everything = categories.every(expanded);
  setExpanded(showAll, everything);
  $('span', showAll).textContent = everything ? 'Collapse services' : 'View all services';
}

categories.forEach(button => button.addEventListener('click', () => toggleCategory(button, !expanded(button))));
showAll?.addEventListener('click', () => {
  const open = !expanded(showAll);
  categories.forEach(button => toggleCategory(button, open));
});
all('[data-service-link]').forEach(link => {
  link.addEventListener('click', () => {
    const target = document.getElementById(link.dataset.serviceLink);
    toggleCategory($('.explore', target), true);
  });
});

// The buttons on the house and the text controls operate the same panels.
const spots = all('[data-spot]');
function selectSpot(value) {
  spots.forEach(button => {
    const active = button.dataset.spot === value;
    if (button.hasAttribute('aria-pressed')) {
      button.setAttribute('aria-pressed', String(active));
    } else {
      setExpanded(button, active);
      $('#' + button.getAttribute('aria-controls')).hidden = !active;
    }
  });
}
spots.forEach(button => button.addEventListener('click', () => selectSpot(button.dataset.spot)));

// Pest profiles and the symptom selector share a single accessible dialog.
const fieldGuide = $('#field-guide');
const tour = $('#tour');
const symptoms = $('#symptoms');

function openGuide(key) {
  const match = key && $('#issue-' + key);
  symptoms.hidden = Boolean(match);
  all('.pest-profile').forEach(profile => { profile.hidden = profile !== match; });
  const heading = $('h2', match || symptoms);
  fieldGuide.setAttribute('aria-labelledby', heading.id);
  if (!fieldGuide.open) fieldGuide.showModal();
  fieldGuide.scrollTop = 0;
  heading.focus({ preventScroll: true });
}
all('[data-pest]').forEach(button => button.addEventListener('click', () => openGuide(button.dataset.pest)));
all('[data-signs]').forEach(button => button.addEventListener('click', () => openGuide()));
$('#tour-btn')?.addEventListener('click', () => {
  tour.showModal();
  tour.scrollTop = 0;
});
all('[data-dismiss]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
for (const panel of [tour, fieldGuide]) {
  panel?.addEventListener('click', event => { if (event.target === panel) panel.close(); });
}

// Match a regional postal city locally. Only cities listed on this site are confirmed.
// Derived from GeoNames US postal codes, https://www.geonames.org/ (CC BY 4.0).
const regionalZips = {"33503":"Balm","33508":"Brandon","33509":"Brandon","33510":"Brandon","33511":"Brandon","33523":"Dade City","33524":"Crystal Springs","33525":"Dade City","33526":"Dade City","33527":"Dover","33530":"Durant","33534":"Gibsonton","33537":"Lacoochee","33539":"Zephyrhills","33540":"Zephyrhills","33541":"Zephyrhills","33542":"Zephyrhills","33543":"Wesley Chapel","33544":"Wesley Chapel","33545":"Wesley Chapel","33547":"Lithia","33548":"Lutz","33549":"Lutz","33550":"Mango","33556":"Odessa","33558":"Lutz","33559":"Lutz","33563":"Plant City","33564":"Plant City","33565":"Plant City","33566":"Plant City","33567":"Plant City","33568":"Riverview","33569":"Riverview","33570":"Ruskin","33571":"Sun City Center","33572":"Apollo Beach","33573":"Sun City Center","33574":"Saint Leo","33575":"Ruskin","33576":"San Antonio","33578":"Riverview","33579":"Riverview","33583":"Seffner","33584":"Seffner","33586":"Sun City","33587":"Sydney","33592":"Thonotosassa","33593":"Trilby","33594":"Valrico","33595":"Valrico","33596":"Valrico","33598":"Wimauma","33601":"Tampa","33602":"Tampa","33603":"Tampa","33604":"Tampa","33605":"Tampa","33606":"Tampa","33607":"Tampa","33608":"Tampa","33609":"Tampa","33610":"Tampa","33611":"Tampa","33612":"Tampa","33613":"Tampa","33614":"Tampa","33615":"Tampa","33616":"Tampa","33617":"Tampa","33618":"Tampa","33619":"Tampa","33620":"Tampa","33621":"Tampa","33622":"Tampa","33623":"Tampa","33624":"Tampa","33625":"Tampa","33626":"Tampa","33629":"Tampa","33630":"Tampa","33631":"Tampa","33633":"Tampa","33634":"Tampa","33635":"Tampa","33637":"Tampa","33646":"Tampa","33647":"Tampa","33650":"Tampa","33655":"Tampa","33660":"Tampa","33661":"Tampa","33662":"Tampa","33663":"Tampa","33664":"Tampa","33672":"Tampa","33673":"Tampa","33674":"Tampa","33675":"Tampa","33677":"Tampa","33679":"Tampa","33680":"Tampa","33681":"Tampa","33682":"Tampa","33684":"Tampa","33685":"Tampa","33686":"Tampa","33687":"Tampa","33688":"Tampa","33689":"Tampa","33694":"Tampa","33701":"St. Petersburg","33702":"St. Petersburg","33703":"St. Petersburg","33704":"St. Petersburg","33705":"St. Petersburg","33706":"St. Petersburg","33707":"St. Petersburg","33708":"St. Petersburg","33709":"St. Petersburg","33710":"St. Petersburg","33711":"St. Petersburg","33712":"St. Petersburg","33713":"St. Petersburg","33714":"St. Petersburg","33715":"St. Petersburg","33716":"St. Petersburg","33729":"St. Petersburg","33730":"St. Petersburg","33731":"St. Petersburg","33732":"St. Petersburg","33733":"St. Petersburg","33734":"St. Petersburg","33736":"St. Petersburg","33737":"St. Petersburg","33738":"St. Petersburg","33740":"St. Petersburg","33741":"St. Petersburg","33742":"St. Petersburg","33743":"St. Petersburg","33744":"Bay Pines","33747":"St. Petersburg","33755":"Clearwater","33756":"Clearwater","33757":"Clearwater","33758":"Clearwater","33759":"Clearwater","33760":"Clearwater","33761":"Clearwater","33762":"Clearwater","33763":"Clearwater","33764":"Clearwater","33765":"Clearwater","33766":"Clearwater","33767":"Clearwater Beach","33769":"Clearwater","33770":"Largo","33771":"Largo","33772":"Seminole","33773":"Largo","33774":"Largo","33775":"Seminole","33776":"Seminole","33777":"Seminole","33778":"Largo","33779":"Largo","33780":"Pinellas Park","33781":"Pinellas Park","33782":"Pinellas Park","33784":"St. Petersburg","33785":"Indian Rocks Beach","33786":"Belleair Beach","33901":"Fort Myers","33902":"Fort Myers","33903":"North Fort Myers","33904":"Cape Coral","33905":"Fort Myers","33906":"Fort Myers","33907":"Fort Myers","33908":"Fort Myers","33909":"Cape Coral","33910":"Cape Coral","33911":"Fort Myers","33912":"Fort Myers","33913":"Fort Myers","33914":"Cape Coral","33915":"Cape Coral","33916":"Fort Myers","33917":"North Fort Myers","33918":"North Fort Myers","33919":"Fort Myers","33920":"Alva","33921":"Boca Grande","33922":"Bokeelia","33924":"Captiva","33927":"El Jobean","33928":"Estero","33929":"Estero","33931":"Fort Myers Beach","33932":"Fort Myers Beach","33936":"Lehigh Acres","33938":"Murdock","33945":"Pineland","33946":"Placida","33947":"Rotonda West","33948":"Port Charlotte","33949":"Port Charlotte","33950":"Punta Gorda","33951":"Punta Gorda","33952":"Port Charlotte","33953":"Port Charlotte","33954":"Port Charlotte","33955":"Punta Gorda","33956":"Saint James City","33957":"Sanibel","33965":"Fort Myers","33966":"Fort Myers","33970":"Lehigh Acres","33971":"Lehigh Acres","33972":"Lehigh Acres","33974":"Lehigh Acres","33976":"Lehigh Acres","33980":"Punta Gorda","33981":"Port Charlotte","33982":"Punta Gorda","33983":"Punta Gorda","33990":"Cape Coral","33991":"Cape Coral","33993":"Cape Coral","33994":"Fort Myers","34101":"Naples","34102":"Naples","34103":"Naples","34104":"Naples","34105":"Naples","34106":"Naples","34107":"Naples","34108":"Naples","34109":"Naples","34110":"Naples","34112":"Naples","34113":"Naples","34114":"Naples","34116":"Naples","34117":"Naples","34119":"Naples","34120":"Naples","34133":"Bonita Springs","34134":"Bonita Springs","34135":"Bonita Springs","34136":"Bonita Springs","34137":"Copeland","34138":"Chokoloskee","34139":"Everglades City","34140":"Goodland","34141":"Ochopee","34142":"Immokalee","34143":"Immokalee","34145":"Marco Island","34146":"Marco Island","34201":"Bradenton","34202":"Bradenton","34203":"Bradenton","34204":"Bradenton","34205":"Bradenton","34206":"Bradenton","34207":"Bradenton","34208":"Bradenton","34209":"Bradenton","34210":"Bradenton","34211":"Bradenton","34212":"Bradenton","34215":"Cortez","34216":"Anna Maria","34217":"Bradenton Beach","34218":"Holmes Beach","34219":"Parrish","34220":"Palmetto","34221":"Palmetto","34222":"Ellenton","34223":"Englewood","34224":"Englewood","34228":"Longboat Key","34229":"Osprey","34230":"Sarasota","34231":"Sarasota","34232":"Sarasota","34233":"Sarasota","34234":"Sarasota","34235":"Sarasota","34236":"Sarasota","34237":"Sarasota","34238":"Sarasota","34239":"Sarasota","34240":"Sarasota","34241":"Sarasota","34242":"Sarasota","34243":"Sarasota","34249":"Sarasota","34250":"Terra Ceia","34251":"Myakka City","34260":"Manasota","34264":"Oneco","34270":"Tallevast","34272":"Laurel","34274":"Nokomis","34275":"Nokomis","34276":"Sarasota","34277":"Sarasota","34278":"Sarasota","34280":"Bradenton","34281":"Bradenton","34282":"Bradenton","34284":"Venice","34285":"Venice","34286":"North Port","34287":"North Port","34288":"North Port","34289":"North Port","34290":"North Port","34291":"North Port","34292":"Venice","34293":"Venice","34295":"Englewood","34610":"Spring Hill","34637":"Land O Lakes","34638":"Land O Lakes","34639":"Land O Lakes","34652":"New Port Richey","34653":"New Port Richey","34654":"New Port Richey","34655":"New Port Richey","34656":"New Port Richey","34660":"Ozona","34667":"Hudson","34668":"Port Richey","34669":"Hudson","34673":"Port Richey","34674":"Hudson","34677":"Oldsmar","34679":"Aripeka","34680":"Elfers","34681":"Crystal Beach","34682":"Palm Harbor","34683":"Palm Harbor","34684":"Palm Harbor","34685":"Palm Harbor","34688":"Tarpon Springs","34689":"Tarpon Springs","34690":"Holiday","34691":"Holiday","34692":"Holiday","34695":"Safety Harbor","34697":"Dunedin","34698":"Dunedin"};
const listedCities = new Set(all('.city-list [data-city]').map(button => button.dataset.city));
const zip = $('#zip-code');
const resultBox = $('.zip-result');
const zipAction = $('#zip-action');
function checkZip(code) {
  const city = regionalZips[code] || '';
  if (city && listedCities.has(city)) {
    return {city, covered:true, message:'We serve ' + city + '! Book a visit or get a quote for ' + code + '.'};
  }
  const location = city ? city + ' (' + code + ')' : code;
  return {city, covered:false, message:'We also serve surrounding areas. Ask us to check your address in ' + location + ' or call (941) 218-1234.'};
}
zip?.addEventListener('input', () => {
  resultBox.hidden = true;
  zip.setCustomValidity('');
});
$('#zip-lookup')?.addEventListener('submit', event => {
  event.preventDefault();
  const digits = zip.value.trim();
  if (!/^[0-9]{5}$/.test(digits)) {
    zip.setCustomValidity('Enter a five-digit ZIP code.');
    zip.reportValidity();
    return;
  }
  const {city, covered, message} = checkZip(digits);
  resultBox.hidden = false;
  $('#zip-feedback').textContent = message;
  const guideLink = $('#zip-guide');
  const localGuide = all('.city-list a[data-city]').find(a=>a.dataset.city===city);
  guideLink.hidden = !covered || !localGuide;
  if (covered && localGuide) {
    guideLink.href=localGuide.href;
    guideLink.textContent=city+' service guide';
  } else {
    guideLink.removeAttribute('href');
    guideLink.textContent='';
  }
  const zipBook = $('#zip-book');
  zipBook.hidden = !covered;
  zipBook.dataset.city = city;
  zipBook.dataset.zip = digits;
  zipAction.textContent = covered ? 'Get a free quote' : 'Ask about coverage';
  zipAction.dataset.zip = digits;
  zipAction.dataset.city = city;
  zipAction.dataset.coverage = String(!covered);
});

// Use the same quote destination as the existing Bug N Lawn homepage.
// Unsent drafts stay in the dialog until the page is closed or a request succeeds.
const dialog = $('#quote');
const form = $('form', dialog);
const request = $('#request');
const thanks = $('#thanks');
const submit = $('button[type=submit]', form);
const error = $('.error', form);
const phone = form.elements.phone;
const service = form.elements.service;
const pageCity = document.body?.dataset.location || '';
const pageService = document.body?.dataset.treatment || '';
let sending = false;

let requestType = 'quote';
let submitLabel = 'Get My Free Quote';
const initialNote = $('#request-note').textContent;
const initialSuccess = $('#success-note').textContent;
const draftMessages = {quote:'', followup:'', coverage:''};

function setRequestType(kind) {
  draftMessages[requestType] = form.elements.message.value;
  requestType = kind;
  form.elements.message.value = draftMessages[kind];
  const support = kind === 'followup';
  const coverage = kind === 'coverage';
  $('#quote-title').textContent = support ? 'Request a callback' : coverage ? 'Check my address' : 'Get a free quote';
  $('#request-note').textContent = support
    ? 'Already a customer? Tell us about your last visit or a new concern and we’ll call you back.'
    : coverage ? 'Tell us your city or community and we’ll confirm whether we serve your neighborhood.' : initialNote;
  $('#details-label').textContent = support ? 'How can we help?' : coverage ? 'Neighborhood or street' : 'What are you seeing?';
  form.elements.message.placeholder = support ? 'For example, a question about my last visit'
    : coverage ? 'Street name, subdivision or nearby landmark' : 'For example, ants near the patio door';
  form.elements._subject.value = support ? 'Bug N Lawn customer callback' : coverage ? 'Bug N Lawn coverage inquiry' : 'New Bug N Lawn quote request';
  submitLabel = support ? 'Request a Callback' : coverage ? 'Check My Area' : 'Get My Free Quote';
  submit.textContent = submitLabel;
  $('#success-note').textContent = support ? 'We received your request. Bug N Lawn will call you back about your service.'
    : coverage ? 'We received your request. We’ll be in touch to confirm coverage for your address.' : initialSuccess;
  error.hidden = true;
}

function setZip(value) {
  form.elements.zip.value = value;
  $('#zip-label').textContent = value ? '(' + value + ')' : '';
}
form.elements.city.addEventListener('input', () => {
  const code = form.elements.zip.value;
  const expected = regionalZips[code];
  if (expected && expected.toLowerCase() !== form.elements.city.value.trim().toLowerCase()) setZip('');
});

all('[data-quote], [data-support]').forEach(button => button.addEventListener('click', () => {
  setMenu(false);
  const parent = button.closest('dialog');
  if (parent) parent.close();
  if (!sending && thanks.hidden) {
    const kind = button.hasAttribute('data-support') ? 'followup' : button.dataset.coverage === 'true' ? 'coverage' : 'quote';
    setRequestType(kind);
    if (button.dataset.quote) service.value = button.dataset.quote;
    else if (kind !== 'followup' && pageService && !service.dataset.edited) service.value = pageService;
    if (button.dataset.city !== undefined || kind === 'coverage') {
      form.elements.city.value = button.dataset.city || '';
      form.elements.city.setCustomValidity('');
      setZip(button.dataset.zip || '');
    } else if (kind === 'quote' && !form.elements.city.value && pageCity) {
      form.elements.city.value = pageCity;
    }
  }
  dialog.showModal();
  dialog.scrollTop = 0;
}));
all('[data-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  if (!thanks.hidden) {
    request.hidden = false;
    thanks.hidden = true;
    dialog.setAttribute('aria-labelledby', 'quote-title');
  }
});

service.addEventListener('change', () => { service.dataset.edited = 'yes'; });
phone.addEventListener('input', () => phone.setCustomValidity(''));
for (const field of [form.elements.name, form.elements.city]) {
  field.addEventListener('input', () => field.setCustomValidity(''));
}

function contactDigits(phone) {
  const digits = phone.value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  phone.setCustomValidity(digits.length === 10 && !/[a-z]/i.test(phone.value) ? '' : 'Enter a 10-digit phone number.');
  return digits;
}
function formatPhone(digits) {
  return '(' + digits.slice(0, 3) + ') ' + digits.slice(3, 6) + '-' + digits.slice(6);
}

async function postRequest(url, data) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);
  try {
    const response = await fetch(url, {
      method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: controller.signal
    });
    if (!response.ok || !(response.headers.get('content-type') || '').includes('application/json')) {
      throw new Error('Unconfirmed response');
    }
    const result = await response.json();
    if (result.errors?.length || result.ok === false) throw new Error('Request failed');
  } finally {
    clearTimeout(timer);
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending) return;
  const digits = contactDigits(phone);
  for (const field of [form.elements.name, form.elements.city]) {
    field.setCustomValidity(field.value.trim() ? '' : 'Please fill out this field.');
  }
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  data.set('phone', formatPhone(digits));
  sending = true;
  submit.disabled = true;
  submit.textContent = 'Sending…';
  error.hidden = true;
  try {
    await postRequest(form.action, data);
    form.reset();
    if (service.dataset) delete service.dataset.edited;
    setZip('');
    Object.keys(draftMessages).forEach(key => { draftMessages[key] = ''; });
    request.hidden = true;
    thanks.hidden = false;
    const heading = $('h2', thanks);
    heading.id = 'sent-title';
    dialog.setAttribute('aria-labelledby', heading.id);
    if (dialog.open) {
      dialog.scrollTop = 0;
      heading.focus();
    }
  } catch {
    error.textContent = 'We couldn’t confirm your request. Please try again or call (941) 218-1234.';
    error.hidden = false;
  } finally {
    sending = false;
    submit.disabled = false;
    submit.textContent = submitLabel;
  }
});

// Book Now collects preferences for the office to confirm. No time slot is reserved.
const booking = $('#booking');
const bookingForm = $('form', booking);
const fields = bookingForm.elements;
const options = $('#visit-options');
const contact = $('#visit-details');
const visitDate = $('#visit-date');
const bookingTitle = $('#booking-title');
const bookingError = $('.error', booking);
const bookingSubmit = $('#send-booking');
const visitPrompt = $('#booking-note').textContent;
const floridaClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'
});
let bookingBusy = false;

function updateDateChoice() {
  const chooseDate = $('#pick-date').checked;
  visitDate.disabled = visitDate.hidden = !chooseDate;
  visitDate.min = floridaClock.format().slice(0, 10);
  visitDate.setCustomValidity('');
}
function validateVisitDate() {
  updateDateChoice();
  if (visitDate.disabled) return true;
  const hour = Number(floridaClock.format().slice(-2));
  const morningPassed = visitDate.value === visitDate.min && hour >= 12 && fields.preferred_time.value === 'Morning';
  if (morningPassed) visitDate.setCustomValidity('Please choose a future morning or another time of day.');
  return visitDate.checkValidity();
}
function selectBookingStep(details) {
  options.hidden = options.disabled = details;
  contact.hidden = contact.disabled = !details;
  bookingError.hidden = true;
  $('#booking-step').textContent = details ? 'Step 2 of 2' : 'Step 1 of 2';
  bookingTitle.textContent = details ? 'Your details' : 'Book a visit';
  $('#booking-note').textContent = details
    ? 'We’ll call to confirm your visit.'
    : visitPrompt;
  if (details) {
    const date = visitDate.disabled ? 'First available' : new Date(visitDate.value + 'T12:00:00')
      .toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    $('#chosen-service').textContent = fields.service.value;
    $('#chosen-date').textContent = date + ' · ' + fields.preferred_time.value;
  } else updateDateChoice();
  booking.scrollTop = 0;
  bookingTitle.focus({preventScroll: true});
}

all('[data-book]').forEach(button => button.addEventListener('click', () => {
  setMenu(false);
  booking.showModal();
  if (bookingBusy || !$('#booking-sent').hidden) return;
  if (pageService && !fields.service.value) fields.service.value = pageService;
  if (pageCity && !fields.city.value) fields.city.value = pageCity;
  if (button.dataset.zip) {
    fields.city.value = button.dataset.city;
    fields.zip.value = button.dataset.zip;
    fields.city.setCustomValidity('');
  }
  selectBookingStep(false);
}));
booking.addEventListener('click', event => { if (event.target === booking) booking.close(); });
booking.addEventListener('close', () => {
  if (!$('#booking-sent').hidden) {
    $('#booking-sent').hidden = true;
    $('#booking-request').hidden = false;
    booking.setAttribute('aria-labelledby','booking-title');
  }
});
$('#edit-visit').addEventListener('click', () => selectBookingStep(false));
options.addEventListener('change', updateDateChoice);
for (const input of [fields.name, fields.city, fields.address, fields.phone]) {
  input.addEventListener('input', () => input.setCustomValidity(''));
}
bookingForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (bookingBusy) return;
  if (!options.hidden) {
    validateVisitDate();
    if (bookingForm.reportValidity()) selectBookingStep(true);
    return;
  }
  // Recheck the date if the visitor left the form open overnight.
  options.disabled = false;
  if (!validateVisitDate()) {
    selectBookingStep(false);
    validateVisitDate();
    visitDate.reportValidity();
    return;
  }
  const digits = contactDigits(fields.phone);
  for (const input of [fields.name, fields.city, fields.address]) {
    input.setCustomValidity(input.value.trim() ? '' : 'Please fill out this field.');
  }
  if (!bookingForm.reportValidity()) {
    options.disabled = true;
    return;
  }
  const data = new FormData(bookingForm);
  data.set('phone', formatPhone(digits));
  options.disabled = contact.disabled = bookingBusy = true;
  bookingError.hidden = true;
  bookingSubmit.textContent = 'Sending…';
  try {
    await postRequest(bookingForm.action, data);
    $('#booking-confirmation').textContent = 'Thanks for your request. Bug N Lawn will call ' +
      data.get('phone') + ' to confirm the date and time of your visit.';
    bookingForm.reset();
    $('#visit-notes').open = false;
    $('#booking-request').hidden = true;
    $('#booking-sent').hidden = false;
    booking.setAttribute('aria-labelledby','booking-receipt');
    if (booking.open) {
      booking.scrollTop = 0;
      $('#booking-receipt').focus();
    }
  } catch {
    bookingError.textContent = 'We couldn’t send your request. Please try again or call (941) 218-1234.';
    bookingError.hidden = false;
  } finally {
    contact.disabled = bookingBusy = false;
    bookingSubmit.textContent = 'Request Appointment';
  }
});

// Links saved before the redesign can still point to the former inline form.
function followSavedQuoteLink() {
  if (location.hash !== "#quote" || document.querySelector("dialog[open]")) return;
  const trigger = document.querySelector("main [data-quote]:not([data-coverage]):not([data-city]):not([hidden])");
  if (trigger) trigger.click();
  else { setRequestType("quote"); dialog.showModal(); }
}
window.addEventListener("hashchange", followSavedQuoteLink);
followSavedQuoteLink();

// Keep local exports navigable when a folder URL would open in a file manager.
if (location.protocol === 'file:') {
  for (const a of document.links) {
    const u=new URL(a.href);
    if (u.protocol==='file:' && u.pathname.endsWith('/')) {
      u.pathname += 'index.html';
      a.href=u.href;
    }
  }
}
