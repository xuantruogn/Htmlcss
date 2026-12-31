const header = document.querySelector(".xo-header");

let lastScrollY = window.scrollY;

window.addEventListener("scroll", function () {
    let currentScroll = window.scrollY;

if (currentScroll <= 0) {
    header.classList.remove("header-hide")
    header.classList.remove("header-show")
}
else if (currentScroll > lastScrollY){
    header.classList.add("header-hide");
    header.classList.remove("header-show");
}

else if ( currentScroll < lastScrollY) {
    header.classList.remove("header-hide");
    header.classList.add("header-show");
}


lastScrollY = currentScroll;

});

const menuf = document.querySelectorAll(".xo-header-left details");
const menuToggle = document.querySelector(".mobile-menu-toggle");
const compactMenu = window.matchMedia("(width < 1150px)");

function setMenuOpen(open) {
    header.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuToggle.textContent = open ? "?" : "?";

    if (!open) {
        menuf.forEach(function (menu) {
            menu.open = false;
        });
    }
}

menuToggle.addEventListener("click", function () {
    setMenuOpen(!header.classList.contains("menu-open"));
});

document.addEventListener("click", function (event) {
    if (!header.classList.contains("menu-open")) return;

    if (!header.contains(event.target) || event.target.closest(".xo-header-left a")) {
        setMenuOpen(false);
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header.classList.contains("menu-open")) {
        setMenuOpen(false);
        menuToggle.focus();
    }
});

compactMenu.addEventListener("change", function () {
    setMenuOpen(false);
});

menuf.forEach(function (menu) {
    menu.addEventListener("mouseenter", function () {
        if (!compactMenu.matches) menu.open = true;
    });

    menu.addEventListener("mouseleave", function () {
        if (!compactMenu.matches) menu.open = false;
    });
});

const labels = document.querySelectorAll(".theme-panel-right label");

labels.forEach(function (label) {
    label.addEventListener("mouseenter", function(){
      label.control.checked= true;
    });
});

const searchBtn = document.querySelector(".search");
const searchPanel = document.querySelector(".search-panel");

    searchBtn.addEventListener("click", function(){
      searchPanel.classList.toggle("active")
});

document.addEventListener("click", function(event) {
    if (!searchBtn.contains(event.target) &&
        !searchPanel.contains(event.target)) {
        closeSearch();
        }
});

function closeSearch() {
    searchPanel.classList.remove("active");
}

document.addEventListener("keydown", function(event) {
    if (event.key == "Escape") {
        closeSearch();
    }
}
);

const products = document.querySelectorAll(".feature > div");
const preview = document.querySelector(".product-preview");
const cartDrawer = document.querySelector(".cart-drawer");
const cartButton = document.querySelector(".xo-header-right .cart");
const cartItems = cartDrawer.querySelector(".cart-items");
const cartTemplate = document.querySelector("#cart-item");
const cartKey = "theme11.cart";
let selectedProduct;
let cart = {};

try {
    const saved = JSON.parse(localStorage.getItem(cartKey));
    if (saved && typeof saved === "object" && !Array.isArray(saved)) {
        cart = saved;
    }
} catch {

}

products.forEach(function (product) {
    const images = product.querySelectorAll("img");
    const actions = product.querySelector(".product-actions");
    const quickView = product.querySelector(".quick-view");
    images[1].hidden = false;
    product.addEventListener("mouseenter", function () {
        images[1].style.opacity = "1";
        actions.classList.add("active");
    });

    product.addEventListener("mouseleave", function () {
        images[1].style.opacity = "0";
        actions.classList.remove("active");
    });

    quickView.addEventListener("mouseenter", function () {
        quickView.classList.add("active");
    });

    quickView.addEventListener("mouseleave", function () {
        quickView.classList.remove("active");
    });

    quickView.addEventListener("click", function () {
        selectedProduct = product;
        preview.querySelector("img").src = images[0].src;
        preview.querySelector("h2").textContent = product.querySelector("a").textContent;
        preview.querySelector(".preview-price").textContent = product.querySelector("span:last-child").textContent;
        preview.showModal();
    });

    product.querySelector(".add-cart").addEventListener("click", function () {
        addToCart(product);
    });
});

preview.querySelector(".preview-add").addEventListener("click", function () {
    preview.close();
    addToCart(selectedProduct);
});

cartButton.addEventListener("click", function () {
    cartDrawer.showModal();
});

function addToCart(product) {
    changeQuantity(product, 1);
    cartDrawer.showModal();
}

function changeQuantity(product, amount) {
    const key = product.querySelector("a").href;
    cart[key] = (cart[key] || 0) + amount;
    if (cart[key] <= 0) {
        delete cart[key];
    }

    renderCart();
    try {
        localStorage.setItem(cartKey, JSON.stringify(cart));
    } catch {
    }
}

function renderCart() {
    let count = 0;
    let total = 0;
    const focused = cartItems.querySelector("button:focus");
    const buttonIndex = Array.from(cartItems.querySelectorAll("button")).indexOf(focused);
    cartItems.replaceChildren();

    products.forEach(function (product) {
        const link = product.querySelector("a");
        const quantity = cart[link.href];
        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
            delete cart[link.href];
            return;
        }

        const price = product.querySelector("span:last-child").textContent;
        const cents = Math.round(Number(price.replace("$", "")) * 100);
        count += quantity;
        total += cents * quantity;

        const item = cartTemplate.content.firstElementChild.cloneNode(true);
        item.querySelector("img").src = product.querySelector("img").src;
        item.querySelector("strong").textContent = link.textContent;
        item.querySelector("p").textContent = price;
        item.querySelector("output").value = quantity;

        item.querySelector(".decrease").addEventListener("click", function () {
            changeQuantity(product, -1);
        });
        item.querySelector(".increase").addEventListener("click", function () {
            changeQuantity(product, 1);
        });
        cartItems.append(item);
    });

    if (buttonIndex >= 0) {
        const buttons = cartItems.querySelectorAll("button");
        const next = buttons[buttonIndex] || buttons[buttons.length - 1] || cartDrawer.querySelector(".close-dialog");
        next.focus();
    }

    cartButton.querySelector("span").textContent = "(" + count + ")";
    const summary = cartDrawer.querySelector(".cart-summary");
    summary.textContent = count === 0 ? "Your cart is empty" : "Subtotal  $" + (total / 100).toFixed(2);
}

renderCart();


const natureList = document.querySelector(".nature-list");
const natureItems = document.querySelectorAll(".nature-item");

let index = 0;
let isDragging = false;
let startX = 0;
let startTranslate = 0;
let distance = 0;
let hasMoved = false;

function showSlide() {
    const distance = natureItems[index].offsetLeft;

    natureList.style.transform = `translate3d(-${distance}px, 0, 0)`;
}


const naturePrev = document.querySelector(".nature-prev");
const natureNext = document.querySelector(".nature-next");

natureNext.addEventListener("click", function () {
    changeSlide(1);
});

naturePrev.addEventListener("click", function () {
    changeSlide(-1);
});

natureList.addEventListener("pointerdown", function (event) {
    if (!event.isPrimary || event.button !== 0) {
        return;
    }

    hasMoved = false;
    isDragging = true;
    startX = event.clientX;
    distance = 0;
    startTranslate = -natureItems[index].offsetLeft;

    natureList.classList.add("dragging");
});

window.addEventListener("pointermove", function (event) {
    if (isDragging && event.isPrimary) {
        distance = event.clientX -startX;

        if (Math.abs(distance) > 5) {
            hasMoved = true;
        }
        const currentTranslate = startTranslate + distance;

        natureList.style.transform = `translate3d(${currentTranslate}px, 0, 0)`;
      }
});

function stopDragging(event) {
    if (event.isPrimary === false) {
        return;
    }

    if (isDragging) {
        isDragging = false;

        natureList.classList.remove("dragging");

        if (event.type === "pointercancel") {
            showSlide();
            return;
        }

        const threshold = natureItems[index].offsetWidth*0.2;
        
        if (distance < -threshold) {
            changeSlide(1);
        } else if (distance > threshold) {
            changeSlide(-1);
        } else {
            showSlide();
        }
    }
}

window.addEventListener("pointerup", stopDragging);
window.addEventListener("pointercancel", stopDragging);
window.addEventListener("blur", stopDragging);

natureList.addEventListener("dragstart", function(event) {
    event.preventDefault(); 
});

natureList.addEventListener("click", function(event) {
    if (hasMoved && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
    }
}, true);

function changeSlide(step) {
    index = index + step;

    if (index >= natureItems.length) {
        index = 0;
    } else if (index < 0) {
        index = natureItems.length - 1;
    }

    showSlide();
}

const revealItems = document.querySelectorAll(`
    .feature > div,
    .main-collection-right,
    .shopthelook,
    .bestseller,
    .nature,
    .warning-left img,
    .accountfeedback img,
    .fb-right img,
    .social-img img
`);

const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.intersectionRatio >= 0.25) {
            entry.target.classList.add('show');
            observer.unobserve(entry.target);
        }
    });
}, {
    rootMargin: '0px 0px -80px 0px',
    threshold: 0.25
});

revealItems.forEach(function (item) {
    item.classList.add('reveal');
    observer.observe(item);
});

document.querySelectorAll('.warning-left img').forEach((item, index) => {
    item.style.transitionDelay = `${index * 0.1}s`;
});

const feedbacks = [
    {
        name: "Kan'Ga",
        content: "I Love This Shit",
        avatar: "Avatar_2.webp",
        photo: "1516862492_optimized_499a95ea-50a7-48e9-be3e-b628887c3c79.webp"
    },
    {
        name: "KaKa",
        content: "I Love This Shit1",
        avatar: "Ellipse_12.webp",
        photo: "tumblr_lzca92toJ01qzleu4o1_400.webp"
    },
    {
        name: "Kga",
        content: "I Love This Shit11",
        avatar: "Ellipse_13.webp",
        photo: "Changeimg_7.webp"
    },
    {
        name: "Kon'Ga",
        content: "I Love This Shit111",
        avatar: "Avatar_2.webp",
        photo: "Change_img_8.webp"
    }
];

const feedbackBox = document.querySelector(".accountfeedback");
const feedbackName = feedbackBox.querySelector("span");
const feedbackContent = feedbackBox.querySelector("p");
const feedbackAvatar = feedbackBox.querySelector("img");
const feedbackPhoto = document.querySelector(".fb-right img");

feedbackBox.insertAdjacentHTML("beforeend", [
    '<div class="feedback-controls">',
    '    <button type="button" class="feedback-prev" aria-label="Previous review">&larr;</button>',
    '    <span class="feedback-count"></span>',
    '    <button type="button" class="feedback-next" aria-label="Next review">&rarr;</button>',
    '</div>'
].join(""));

const feedbackCount = feedbackBox.querySelector(".feedback-count");
feedbackContent.setAttribute("aria-live", "polite");
let feedbackIndex = 0;

function showFeedback() {
    const current = feedbacks[feedbackIndex];
    const folder = "public/Images/flanner_files/";

    feedbackName.textContent = current.name;
    feedbackContent.textContent = current.content;
    feedbackAvatar.src = folder + current.avatar;
    feedbackPhoto.src = folder + current.photo;
    feedbackCount.textContent = (feedbackIndex + 1) + " / " + feedbacks.length;
}

function animateFeedback(element, startTransform, duration, delay) {
    element.getAnimations().forEach(function (animation) {
        animation.cancel();
    });

    element.animate([
        { opacity: 0, transform: startTransform },
        { opacity: 1, transform: "none" }
    ], {
        duration: duration,
        delay: delay,
        easing: "cubic-bezier(0, 0, 0.3, 1)",
        fill: "backwards"
    });
}

function changeFeedback(step) {
    feedbackIndex += step;

    if (feedbackIndex >= feedbacks.length) {
        feedbackIndex = 0;
    } else if (feedbackIndex < 0) {
        feedbackIndex = feedbacks.length - 1;
    }

    showFeedback();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    animateFeedback(feedbackPhoto, "scale(1.08)", 900, 0);
    animateFeedback(feedbackAvatar, "translateY(1rem)", 500, 0);
    animateFeedback(feedbackName, "translateY(1rem)", 500, 75);
    animateFeedback(feedbackContent, "translateY(1.5rem)", 500, 150);
}

feedbackBox.querySelector(".feedback-prev").addEventListener("click", function () {
    changeFeedback(-1);
});

feedbackBox.querySelector(".feedback-next").addEventListener("click", function () {
    changeFeedback(1);
});

showFeedback();


const bslTabs = document.querySelectorAll(".best-seller-top input");
const bslItems = document.querySelectorAll(".bestseller .meanbsl");

bslTabs.forEach((tab, index) => {
    tab.addEventListener("change", () => {
        bslItems.forEach(item => {
            item.classList.remove("active");
        });

        bslItems[index].classList.add("active");
    });

    if (tab.checked) {
        bslItems[index].classList.add("active");
    }
});

document.querySelectorAll(".meanbsl").forEach(group => {
    const track = group.querySelector(".bsl-track");
    const products = group.querySelectorAll(".bsl-product");
    const prev = group.querySelector(".bsl-prev");
    const next = group.querySelector(".bsl-next");

    if (!track || !prev || !next) return;

    let index = 0;

    function update() {
        track.style.transform = `translateX(-${index * 100}%)`;
    }

    next.addEventListener("click", () => {
        if (index < products.length - 1) {
            index++;
            update();
        }
    });

    prev.addEventListener("click", () => {
        if (index > 0) {
            index--;
            update();
        }
    });
});

document.querySelectorAll(".bsl-images").forEach(group => {
    const images = group.querySelectorAll("img");

    if (images.length < 2) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let imageIndex = 0;
    let timer = null;
    let inView = false;

    function nextImage() {
        images[imageIndex].classList.remove("active");
        imageIndex = (imageIndex + 1) % images.length;
        images[imageIndex].classList.add("active");
    }

    function syncTimer() {
        const shouldRun = inView && !document.hidden && !reducedMotion.matches;

        if (shouldRun && timer === null) {
            timer = setInterval(nextImage, 2500);
        } else if (!shouldRun && timer !== null) {
            clearInterval(timer);
            timer = null;
        }
    }

    if ("IntersectionObserver" in window) {
        const imageObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                inView = entry.isIntersecting && entry.intersectionRatio >= 0.25;
                syncTimer();
            });
        }, {
            threshold: 0.25
        });

        imageObserver.observe(group);
    }

    document.addEventListener("visibilitychange", syncTimer);
    reducedMotion.addEventListener("change", syncTimer);
});


const backToTop = document.querySelector(".back-to-top");

let lastBottomScroll = window.scrollY;

window.addEventListener("scroll", function () {
    let currentScroll = window.scrollY;

    if (currentScroll > 400 && currentScroll < lastBottomScroll) {
        backToTop.style.display = "block";
    } else {
        backToTop.style.display = "none";
    }

    lastBottomScroll = currentScroll;
});

backToTop.addEventListener("click", function () {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});
