
// ========================================
// DOM SELECTORS
// ========================================

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];


// ========================================
// MOBILE NAVIGATION
// ========================================

const burger = $('#burger');

const menu = o => {
    document.body.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o);
};

burger.onclick = () => {
    menu(!document.body.classList.contains('open'));
};

$$('nav a').forEach(a => {
    a.onclick = () => menu(false);
});


// ========================================
// SERVICES DATA
// ========================================

const S = [
    [
        'Children’s skin',
        'Gentle care for eczema, nappy rash and birthmarks.',
        'a'
    ],
    [
        'Acne care',
        'A plan for teens and adults that fits daily life.',
        'b'
    ],
    [
        'Pigmentation',
        'Understand dark marks and uneven tone, and your options.',
        'c'
    ],
    [
    'Anti-ageing treatments',
    'Explore treatments that support smoother-looking skin, improve hydration and soften the appearance of fine lines.',
    'b'
    ],
   [
    'Mole checks/ Skin',
    'Professional assessment of new, changing or unusual moles to help identify skin concerns early.',
    'c'
    ],
    [
        'Cellulite treatments',
        'Explore options that may help improve the appearance and texture of cellulite.',
        'b'
    ]
];


// ========================================
// ANIMATED TEXT WORDS
// ========================================

const words = t => {
    return t.split(' ').map(w => `
        <span
            class="w"
            style="
                --x:${Math.random() * 120 - 60 | 0}px;
                --y:${Math.random() * 100 - 50 | 0}px;
                --t:${Math.random() * 60 - 30 | 0}deg;
            "
        >${w}</span>
    `).join('');
};


// ========================================
// GENERATE SERVICE SLIDES AND DOTS
// ========================================

const svc = $('#svc');
const dots = $('#dots');

S.forEach((s, i) => {

    const d = document.createElement('div');

    d.className = 'slide';

    d.innerHTML = `
        <h2>${words(s[0])}</h2>
        <div class="ph pic" data-k="service${i}"></div>
        <p>${words(s[1])}</p>
    `;

    svc.prepend(d);


    // Create navigation dot

    const b = document.createElement('button');

    b.ariaLabel = s[0];

    b.onclick = () => {
        const t = $('#services');

        scrollTo(
            0,
            t.offsetTop +
            (t.offsetHeight - innerHeight) * (i + .5) / S.length
        );
    };

    dots.append(b);

});


// Service slide counter

const left = document.createElement('small');

dots.append(left);


// ========================================
// SCROLL ELEMENTS
// ========================================

const slides = $$('.slide').reverse();
const steps = $$('.step');

const row = $('#row');
const path = $('#line path');

let len = 0;


// ========================================
// SCROLL PROGRESS
// ========================================

const prog = e => {
    return Math.min(
        1,
        Math.max(
            0,
            -e.getBoundingClientRect().top /
            (e.offsetHeight - innerHeight)
        )
    );
};


// ========================================
// DRAW CONNECTING SVG LINE
// ========================================

function draw() {

    const p = steps.map(s => [
        s.offsetLeft,
        s.offsetTop + 45,
        s.offsetWidth
    ]);

    path.setAttribute(
        'd',
        p.map((c, i) => {

            return i
                ? `C${p[i - 1][0] + p[i - 1][2] + 45} ${p[i - 1][1]},${c[0] - 45} ${c[1]},${c[0]} ${c[1]}H${c[0] + c[2]}`
                : `M${c[0]} ${c[1]}H${c[0] + c[2]}`;

        }).join('')
    );

    len = path.getTotalLength();

    path.style.strokeDasharray = len;
}


// ========================================
// SCROLL ANIMATIONS
// ========================================

function scroll_() {

    // Intro text animation

    const h = $$('.say h2');

    const a = Math.min(
        2,
        prog($('#say')) * 3 | 0
    );

    h.forEach((e, i) => {
        e.classList.toggle('on', i == a);
    });


    // Service slide animation

    const n = Math.min(
        S.length - 1,
        prog($('#services')) * S.length | 0
    );

    slides.forEach((e, i) => {
        e.classList.toggle('on', i == n);
    });


    // Active service navigation dot

    [...dots.children]
        .slice(0, -1)
        .forEach((e, i) => {
            e.classList.toggle('on', i == n);
        });


    // Service counter text

    left.textContent = `
        ${n + 1} of ${S.length},
        ${n < S.length - 1
            ? S.length - 1 - n + ' more to scroll'
            : 'last one'
        }
    `;


    // Horizontal why-section movement

    const q = prog($('#why'));

    row.style.transform = `
        translateX(${
            -q * Math.max(0, row.scrollWidth - innerWidth)
        }px)
    `;


    // SVG line drawing animation

    path.style.strokeDashoffset = len * (
        1 - Math.min(1, q * .9 + .15)
    );


    // Activate timeline steps

    steps.forEach((e, i) => {
        e.classList.toggle(
            'on',
            q * .9 + .15 >= i / 5
        );
    });

}


// ========================================
// FADE-IN INTERSECTION OBSERVER
// ========================================

const io = new IntersectionObserver(
    es => {
        es.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('in');
            }
        });
    },
    {
        threshold: .2
    }
);

$$('.fade').forEach(e => {
    io.observe(e);
});


// ========================================
// SCROLL AND RESIZE EVENTS
// ========================================

addEventListener('scroll', scroll_, {
    passive: true
});

addEventListener('resize', () => {
    draw();
    scroll_();
});

draw();
scroll_();

document.fonts.ready.then(() => {
    draw();
    scroll_();
});


// ========================================
// BOOKING DIALOG
// ========================================

const bk = $('#bk');
const body = $('#bkb');


// Step 1: Choose a service

function choose() {

    body.innerHTML = `
        <h3>Choose a service</h3>
        <p>Step 1 of 2</p>

        <div class="opts">
            ${S.map(s => `<button>${s[0]}</button>`).join('')}
        </div>
    `;

    body.querySelectorAll('button').forEach(b => {
        b.onclick = () => details(b.textContent);
    });

}


// Step 2: Enter patient details

function details(s) {

    body.innerHTML = `
        <h3>${s}</h3>
        <p>Step 2 of 2</p>

        <form>

            <label>
                Your name
                <input required autocomplete="name">
            </label>

            <label>
                Phone
                <input required type="tel" autocomplete="tel">
            </label>

            <label>
                Email
                <input required type="email" autocomplete="email">
            </label>

            <label>
                Patient’s age
                <input type="number" min="0" max="120">
            </label>

            <button>Request appointment</button>

        </form>
    `;


    // Form submission preview

    body.querySelector('form').onsubmit = e => {

        e.preventDefault();

        body.innerHTML = `
            <h3>Preview only</h3>

            <p>
                Nothing was sent or saved.
                Online booking still needs to be connected,
                so please contact the practice directly.
            </p>
        `;

    };

}


// Open booking dialog

$$('.book').forEach(b => {

    b.onclick = () => {

        menu(false);

        choose();

        bk.showModal();

    };

});


// ========================================
// COOKIE SETTINGS DIALOG
// ========================================

$('#ck').onclick = () => {

    try {
        $('#an').checked = localStorage.cookies == 'all';
    } catch (e) {}

    $('#cd').showModal();

};


// Save cookie preferences

$('#save').onclick = () => {

    try {
        localStorage.cookies = $('#an').checked
            ? 'all'
            : 'essential';
    } catch (e) {}

    $('#cd').close();

};


// Close dialogs

$$('.x').forEach(b => {

    b.onclick = () => {
        b.closest('dialog').close();
    };

});


// ========================================
// COOKIE BANNER
// ========================================

const bar = $('#bar');

try {

    if (localStorage.cookies) {
        bar.hidden = 1;
        bar.style.display = 'none';
    }

} catch (e) {}


// Manage cookie settings

$('#manage').onclick = () => {
    $('#ck').click();
};


// Accept essential cookies

$('#ok').onclick = () => {

    try {
        localStorage.cookies = 'essential';
    } catch (e) {}

    bar.style.display = 'none';

};


// Hide banner after saving preferences

$('#save').addEventListener('click', () => {
    bar.style.display = 'none';
});


// ========================================
// SERVICE IMAGE PLACEMENT
// ========================================

$$('#svcimgs img').forEach(m => {

    slides[m.dataset.s]
        .querySelector('.pic')
        .append(m);

});


// ========================================
// RANDOM POSITION GENERATOR
// ========================================

const rnd = n => {
    return (Math.random() * n - n / 2 | 0) + 'px';
};


// ========================================
// MOBILE MENU FRAGMENT ANIMATION
// ========================================

for (let i = 0; i < 60; i++) {

    const b = document.createElement('b');

    b.style.cssText = `
        --x:${rnd(300)};
        --y:${rnd(300)};
        --r2:${Math.random() * 90 - 45 | 0}deg;
        --t:${Math.random() * .45}s;
    `;

    $('#frag').append(b);

}


// ========================================
// NAVIGATION LETTER ANIMATIONS
// ========================================

$$('nav a').forEach(a => {

    a.setAttribute('aria-label', a.textContent);

    a.innerHTML = [...a.textContent]
        .map(c => {

            return `
                <span
                    class="w"
                    aria-hidden="true"
                    style="
                        --x:${rnd(160)};
                        --y:${rnd(120)};
                        --t:${Math.random() * .25}s;
                    "
                >${c == ' ' ? '&nbsp;' : c}</span>
            `;

        })
        .join('');

});



/* ========================================
   CLINIC IMAGE GALLERY
======================================== */

const mainClinicImage = $('#mainClinicImage');
const imageCaption = $('#imageCaption');

$$('.gallery-thumb').forEach(thumb => {

    thumb.addEventListener('click', () => {

        // Change main image
        mainClinicImage.src = thumb.dataset.image;

        // Update caption
        imageCaption.textContent = thumb.dataset.caption;

        // Update active thumbnail
        $$('.gallery-thumb').forEach(item => {
            item.classList.remove('active');
        });

        thumb.classList.add('active');

    });

});
