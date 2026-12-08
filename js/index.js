
/* ========================================
   M.ASH — MAIN JAVASCRIPT
======================================== */

/* ========================================
   1. MOBILE NAVIGATION
======================================== */

const menuToggle = document.querySelector(".menu-toggle");
const navbar = document.querySelector(".navbar");

if (menuToggle && navbar) {
    const menuIcon = menuToggle.querySelector("i");

    function closeMenu() {
        navbar.classList.remove("active");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");

        if (menuIcon) {
            menuIcon.classList.remove("fa-xmark");
            menuIcon.classList.add("fa-bars");
        }
    }

    menuToggle.addEventListener("click", () => {
        const isOpen = navbar.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", String(isOpen));

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

        if (menuIcon) {
            menuIcon.classList.toggle("fa-bars", !isOpen);
            menuIcon.classList.toggle("fa-xmark", isOpen);
        }
    });

    // Close menu after clicking a navigation link
    navbar.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    // Close menu when clicking outside
    document.addEventListener("click", (event) => {
        const clickedInsideMenu = navbar.contains(event.target);
        const clickedToggle = menuToggle.contains(event.target);

        if (!clickedInsideMenu && !clickedToggle) {
            closeMenu();
        }
    });

    // Close menu with Escape key
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    // Reset menu on desktop
    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            closeMenu();
        }
    });
}


/* ========================================
   2. PROJECT CATEGORY FILTERS
======================================== */

const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

if (filterButtons.length && projectCards.length) {

    filterButtons.forEach((button) => {

        button.addEventListener("click", () => {

            const selectedFilter = button.dataset.filter;

            // Update active button
            filterButtons.forEach((filterButton) => {

                const isActive = filterButton === button;

                filterButton.classList.toggle("active", isActive);

                filterButton.setAttribute(
                    "aria-pressed",
                    String(isActive)
                );

            });

            // Filter projects
            projectCards.forEach((card) => {

                const category = card.dataset.category;

                const shouldShow =
                    selectedFilter === "all" ||
                    category === selectedFilter;

                card.hidden = !shouldShow;

            });

        });

    });

    // Set initial accessibility state
    filterButtons.forEach((button) => {

        button.setAttribute(
            "aria-pressed",
            String(button.classList.contains("active"))
        );

    });

}


/* ========================================
   3. CONTACT FORM
======================================== */

// Replace with your actual business email
const CONTACT_EMAIL = "YOUR_EMAIL";

const serviceSelect = document.querySelector("#service");

// Add Full-Stack service to the dropdown
if (
    serviceSelect &&
    !serviceSelect.querySelector(
        'option[value="Full-Stack Web Application"]'
    )
) {

    const fullStackOption = document.createElement("option");

    fullStackOption.value = "Full-Stack Web Application";

    fullStackOption.textContent = "Full-Stack Web Application";

    serviceSelect.appendChild(fullStackOption);

}


const contactForm = document.querySelector("#contact-form");

if (contactForm) {

    contactForm.addEventListener("submit", (event) => {

        event.preventDefault();

        // Validate required fields
        if (!contactForm.reportValidity()) {
            return;
        }

        const formData = new FormData(contactForm);

        const name = String(
            formData.get("name") || ""
        ).trim();

        const email = String(
            formData.get("email") || ""
        ).trim();

        const business = String(
            formData.get("business") || ""
        ).trim();

        const service = String(
            formData.get("service") || ""
        ).trim();

        const message = String(
            formData.get("message") || ""
        ).trim();


        if (!name || !email || !service || !message) {
            return;
        }

        // Check email configuration
        if (CONTACT_EMAIL === "YOUR_EMAIL") {

            alert(
                "Please configure your business email in main.js before using the contact form."
            );

            return;
        }


        // Email subject
        const subject = `New ${service} Inquiry — ${name}`;


        // Email body
        const body = [

            "Hello M.ASH,",

            "",

            "I would like to discuss a project.",

            "",

            `Full Name: ${name}`,

            `Email Address: ${email}`,

            `Business Name: ${business || "Not provided"}`,

            `Required Service: ${service}`,

            "",

            "Project Description:",

            message,

            "",

            "Sent from the M.ASH website."

        ].join("\n");


        // Generate email link
        const mailtoUrl =
            `mailto:${CONTACT_EMAIL}` +
            `?subject=${encodeURIComponent(subject)}` +
            `&body=${encodeURIComponent(body)}`;


        // Open default email application
        window.location.href = mailtoUrl;

    });

}


/* ========================================
   4. DYNAMIC FOOTER YEAR
======================================== */

const footerYear = document.querySelector(".footer-bottom p");

if (footerYear) {

    footerYear.innerHTML =
        `&copy; ${new Date().getFullYear()} M.ASH. All rights reserved.`;

}


/* ========================================
   5. INITIALIZATION
======================================== */

document.addEventListener("DOMContentLoaded", () => {

    console.log("M.ASH website initialized successfully.");

});
