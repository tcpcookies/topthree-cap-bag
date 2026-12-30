/* =========================================================
   TOP THREE CAP & BAG — site behaviour
   ========================================================= */

const WHATSAPP_NUMBER = '8613129456508';
const CONTACT_EMAIL = 'bravelee@topthreecap.com';

(function () {
  'use strict';

  /* ---------- sticky header state ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- mobile navigation ---------- */
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');

  if (navToggle && nav) {
    const closeNav = () => {
      nav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
    };

    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('nav-open', open);
    });

    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNav));

    document.addEventListener('click', (event) => {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeNav();
    });
  }

  /* ---------- scroll reveal ---------- */
  const revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length) {
    if (!('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('in-view'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
      );
      revealItems.forEach((el) => observer.observe(el));
    }
  }

  /* ---------- FAQ: keep one item open at a time ---------- */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- toast ---------- */
  const toast = document.querySelector('.toast');
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
  }

  /* ---------- copy-to-clipboard ---------- */
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      showToast('Copied: ' + text);
    } catch (error) {
      showToast('Copy failed — please select the text manually.');
    }
  }

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', () => copyText(button.getAttribute('data-copy')));
  });

  /* ---------- contact form: email + WhatsApp deep links ---------- */
  const form = document.getElementById('inquiryForm');

  if (form) {
    const status = document.getElementById('formStatus');

    // Pre-select a product when arriving from a "Quote this style" link.
    const requestedProduct = new URLSearchParams(window.location.search).get('product');
    if (requestedProduct) {
      const select = form.elements['interest'];
      const match = Array.from(select.options).find(
        (option) => option.value.toLowerCase() === requestedProduct.toLowerCase()
      );
      if (match) select.value = match.value;
    }

    const readValue = (name) => {
      const field = form.elements[name];
      return field && field.value ? field.value.trim() : '';
    };

    const buildInquiry = () => {
      const name = readValue('name');
      const company = readValue('company');
      const email = readValue('email');
      const country = readValue('country');
      const interest = readValue('interest');
      const quantity = readValue('quantity');
      const artwork = readValue('artwork');
      const message = readValue('message');

      const lines = [
        'Hello TOP THREE CAP & BAG,',
        '',
        'I would like to request a quotation.',
        '',
        'Name: ' + name,
        'Company: ' + (company || '—'),
        'Email: ' + email,
        'Country / region: ' + (country || '—'),
        'Product interest: ' + interest,
        'Estimated quantity: ' + (quantity || '—'),
        'Artwork / reference link: ' + (artwork || '—'),
        '',
        'Project details:',
        message,
      ];

      const subject = 'Cap / bag inquiry — ' + (company || name);
      return { subject, body: lines.join('\n'), email, name, company };
    };

    const setStatus = (text) => {
      if (!status) return;
      status.textContent = text;
      status.classList.add('is-visible');
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const inquiry = buildInquiry();
      const submitter = event.submitter;
      const viaWhatsApp = submitter && submitter.id === 'waSend';

      if (viaWhatsApp) {
        const text = inquiry.body + '\n\nSent from topthreecap.com';
        const url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
        window.open(url, '_blank', 'noopener,noreferrer');
        setStatus('WhatsApp is opening in a new tab with your inquiry pre-filled. If nothing happens, email us at ' + CONTACT_EMAIL + '.');
        return;
      }

      const mailto =
        'mailto:' + CONTACT_EMAIL +
        '?subject=' + encodeURIComponent(inquiry.subject) +
        '&body=' + encodeURIComponent(inquiry.body + '\n\nSent from topthreecap.com');

      window.location.href = mailto;
      setStatus('Your email app is opening with the inquiry pre-filled. If it does not open, email ' + CONTACT_EMAIL + ' directly.');
    });
  }

  /* ---------- footer year ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
