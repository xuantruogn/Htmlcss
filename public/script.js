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

menuf.forEach(function (menu) {
    menu.addEventListener("mouseenter", function () {
      menu.open = true;
   });

    menu.addEventListener("mouseleave", function () {
      menu.open = false;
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
    hasMoved = false;
    if (event.pointerType !== "mouse" || event.button !==0) {
        return;
    }

    isDragging = true;
    startX = event.clientX;
    distance = 0;
    startTranslate = -natureItems[index].offsetLeft;

    natureList.classList.add("dragging");
});

window.addEventListener("pointermove", function (event) {
    if (isDragging) {
        distance = event.clientX -startX;

        if (Math.abs(distance) > 5) {
            hasMoved = true;
        }
        const currentTranslate = startTranslate + distance;

        natureList.style.transform = `translate3d(${currentTranslate}px, 0, 0)`;
      }
});

function stopDragging() {
    if (isDragging) {
        isDragging = false;

        natureList.classList.remove("dragging");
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
