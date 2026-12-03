/* ========================================
   CV AUTO - JavaScript
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ===== MOBILE HAMBURGER MENU ===== */
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    /* ===== ACTIVE NAV LINK BASED ON CURRENT PAGE ===== */
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
        const linkHref = link.getAttribute('href');
        if (linkHref === currentPage) {
            link.classList.add('active');
        } else if (currentPage === '' && linkHref === 'index.html') {
            link.classList.add('active');
        }
    });

    /* ===== SMOOTH SCROLL FOR ANCHOR LINKS ===== */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    /* ===== FADE-IN ANIMATIONS ON SCROLL ===== */
    const fadeElements = document.querySelectorAll('.fade-in');
    if (fadeElements.length > 0 && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        fadeElements.forEach(el => observer.observe(el));
    } else {
        // Fallback: just show all
        fadeElements.forEach(el => el.classList.add('visible'));
    }

    /* ===== STATS COUNT-UP ===== */
    const statNums = document.querySelectorAll('.stat-num[data-count]');
    const showFinal = (el) => {
        el.textContent = Number(el.dataset.count).toLocaleString('en-US') + (el.dataset.suffix || '');
    };
    const countUp = (el) => {
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const start = performance.now();
        const duration = 1600;
        const tick = (now) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
            if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (statNums.length && 'IntersectionObserver' in window && !reduceMotion) {
        const statObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    countUp(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        statNums.forEach(el => statObserver.observe(el));
    } else {
        statNums.forEach(showFinal);
    }

    /* ===== NAVBAR SCROLL EFFECT ===== */
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        const updateNavbar = () => navbar.classList.toggle('scrolled', window.scrollY > 50);
        window.addEventListener('scroll', updateNavbar, { passive: true });
        updateNavbar();
    }

    /* ===== AED PRICE HELPERS + MONTHLY FINANCE ESTIMATE ===== */
    const formatAED = (n) => 'AED ' + Math.round(n).toLocaleString('en-US');
    const priceOf = (card) => {
        const el = card.querySelector('.car-price');
        return el ? parseInt(el.textContent.replace(/[^\d]/g, ''), 10) || 0 : 0;
    };

    // 20% down, 60 months, 3.49% p.a. (indicative only)
    const monthlyPayment = (price) => {
        const principal = price * 0.8;
        const r = 0.0349 / 12;
        const n = 60;
        return principal * r / (1 - Math.pow(1 + r, -n));
    };

    document.querySelectorAll('.car-card').forEach(card => {
        const price = priceOf(card);
        const footer = card.querySelector('.car-footer');
        if (!price || !footer) return;
        const monthly = Math.round(monthlyPayment(price) / 10) * 10;
        const line = document.createElement('div');
        line.className = 'car-finance';
        line.innerHTML = `From <strong>${formatAED(monthly)}</strong> / month*`;
        footer.parentNode.insertBefore(line, footer);
    });

    /* ===== INVENTORY FILTERING ===== */
    const applyFilterBtn = document.getElementById('applyFilter');
    const resetFilterBtn = document.getElementById('resetFilter');
    const filterBrand = document.getElementById('filterBrand');
    const filterBody = document.getElementById('filterBody');
    const filterPrice = document.getElementById('filterPrice');
    const inventoryGrid = document.getElementById('inventoryGrid');
    const noResults = document.getElementById('noResults');

    function applyFilters() {
        if (!inventoryGrid) return;

        const brand = filterBrand ? filterBrand.value : 'all';
        const body = filterBody ? filterBody.value : 'all';
        const priceRange = filterPrice ? filterPrice.value : 'all';

        const cars = inventoryGrid.querySelectorAll('.car-card');
        let visibleCount = 0;

        cars.forEach(car => {
            const carBrand = car.getAttribute('data-brand');
            const carBody = car.getAttribute('data-body');
            const carPrice = parseInt(car.getAttribute('data-price') || 0);

            let visible = true;

            if (brand !== 'all' && carBrand !== brand) visible = false;
            if (body !== 'all' && carBody !== body) visible = false;

            if (priceRange !== 'all') {
                const [min, max] = priceRange.split('-').map(Number);
                if (carPrice < min || carPrice > max) visible = false;
            }

            if (visible) {
                car.style.display = '';
                visibleCount++;
            } else {
                car.style.display = 'none';
            }
        });

        if (noResults) {
            noResults.style.display = visibleCount === 0 ? 'block' : 'none';
        }
    }

    if (applyFilterBtn) applyFilterBtn.addEventListener('click', applyFilters);
    if (resetFilterBtn) {
        resetFilterBtn.addEventListener('click', () => {
            if (filterBrand) filterBrand.value = 'all';
            if (filterBody) filterBody.value = 'all';
            if (filterPrice) filterPrice.value = 'all';
            applyFilters();
        });
    }

    /* ===== INQUIRE BUTTONS (INVENTORY) ===== */
    const inquireModal = document.getElementById('inquireModal');
    const inquireForm = document.getElementById('inquireForm');
    const inquireFormView = document.getElementById('inquireFormView');
    const inquireSuccessView = document.getElementById('inquireSuccessView');

    const closeInquiry = () => inquireModal && inquireModal.classList.remove('active');

    document.querySelectorAll('.inquire-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!inquireModal) return;
            const card = btn.closest('.car-card');
            const name = card ? card.querySelector('.car-name').textContent.trim() : 'Vehicle';
            const price = card ? priceOf(card) : 0;
            document.getElementById('inquireCarName').textContent = name;
            document.getElementById('inquireCarPrice').textContent = price ? formatAED(price) : '';
            document.getElementById('inquireVehicle').value = name;
            if (inquireFormView) inquireFormView.hidden = false;
            if (inquireSuccessView) inquireSuccessView.hidden = true;
            inquireModal.classList.add('active');
            const first = inquireForm && inquireForm.querySelector('input[name="name"]');
            if (first) first.focus();
        });
    });

    if (inquireForm) {
        inquireForm.addEventListener('submit', (e) => {
            e.preventDefault();
            inquireForm.reset();
            inquireFormView.hidden = true;
            inquireSuccessView.hidden = false;
        });
    }

    const closeInquireModal = document.getElementById('closeInquireModal');
    if (closeInquireModal) closeInquireModal.addEventListener('click', closeInquiry);
    const inquireDoneBtn = document.getElementById('inquireDoneBtn');
    if (inquireDoneBtn) inquireDoneBtn.addEventListener('click', closeInquiry);

    /* ===== LOAD MORE BUTTON ===== */
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            loadMoreBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
            setTimeout(() => {
                loadMoreBtn.innerHTML = 'No More Vehicles';
                loadMoreBtn.disabled = true;
                loadMoreBtn.classList.remove('pulse');
                loadMoreBtn.style.opacity = '0.6';
            }, 1000);
        });
    }

    /* ===== SELL CAR FORM ===== */
    const sellCarForm = document.getElementById('sellCarForm');
    const sellModal = document.getElementById('sellModal');
    const closeSellModal = document.getElementById('closeSellModal');

    if (sellCarForm) {
        sellCarForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (sellModal) sellModal.classList.add('active');
            sellCarForm.reset();
            // Reset file upload label
            const fileLabel = document.querySelector('.file-upload-label span');
            if (fileLabel) fileLabel.textContent = 'Click to upload images';
        });
    }

    if (closeSellModal) {
        closeSellModal.addEventListener('click', () => {
            sellModal.classList.remove('active');
        });
    }

    /* ===== FILE UPLOAD LABEL UPDATE ===== */
    const fileUpload = document.getElementById('fileUpload');
    if (fileUpload) {
        fileUpload.addEventListener('change', () => {
            const fileLabel = document.querySelector('.file-upload-label span');
            if (fileLabel) {
                const count = fileUpload.files.length;
                fileLabel.textContent = count > 0
                    ? `${count} file${count > 1 ? 's' : ''} selected`
                    : 'Click to upload images';
            }
        });
    }

    /* ===== CONTACT FORM ===== */
    const contactForm = document.getElementById('contactForm');
    const contactModal = document.getElementById('contactModal');
    const closeContactModal = document.getElementById('closeContactModal');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (contactModal) contactModal.classList.add('active');
            contactForm.reset();
        });
    }

    if (closeContactModal) {
        closeContactModal.addEventListener('click', () => {
            contactModal.classList.remove('active');
        });
    }

    /* ===== CLOSE MODAL ON BACKDROP CLICK ===== */
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });

    /* ===== CLOSE MODAL ON ESCAPE KEY ===== */
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(m => m.classList.remove('active'));
        }
    });

});