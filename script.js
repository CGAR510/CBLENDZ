const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const toggle = document.querySelector("[data-nav-toggle]");
const glow = document.querySelector(".cursor-glow");
const revealEls = document.querySelectorAll(".reveal");
const leadForm = document.querySelector("[data-lead-form]");
const leadCount = document.querySelector("[data-lead-count]");
const formStatus = document.querySelector("[data-form-status]");
const exportButton = document.querySelector("[data-export-leads]");
const bookingForm = document.querySelector("[data-booking-form]");
const bookingCount = document.querySelector("[data-booking-count]");
const bookingStatus = document.querySelector("[data-booking-status]");
const exportBookingsButton = document.querySelector("[data-export-bookings]");
const leadStorageKey = "curtblendz-product-leads";
const bookingStorageKey = "curtblendz-booking-requests";

const syncScrollState = () => {
  const y = window.scrollY;
  header.classList.toggle("is-scrolled", y > 16);
  document.documentElement.style.setProperty("--scroll", y.toFixed(0));
};

const closeNav = () => {
  nav.classList.remove("is-open");
  document.body.classList.remove("nav-open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open menu");
};

toggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  document.body.classList.toggle("nav-open", isOpen);
  toggle.setAttribute("aria-expanded", String(isOpen));
  toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

nav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    closeNav();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeNav();
  }
});

if (glow && window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener(
    "pointermove",
    (event) => {
      glow.style.transform = `translate3d(${event.clientX - 130}px, ${event.clientY - 130}px, 0)`;
    },
    { passive: true },
  );
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -60px" },
  );

  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

const getLeads = () => JSON.parse(localStorage.getItem(leadStorageKey) || "[]");
const getBookings = () => JSON.parse(localStorage.getItem(bookingStorageKey) || "[]");

const setLeads = (leads) => {
  localStorage.setItem(leadStorageKey, JSON.stringify(leads));
  if (leadCount) {
    leadCount.textContent = String(leads.length);
  }
};

const setBookings = (bookings) => {
  localStorage.setItem(bookingStorageKey, JSON.stringify(bookings));
  if (bookingCount) {
    bookingCount.textContent = String(bookings.length);
  }
};

const toCsvValue = (value) => `"${String(value).replaceAll('"', '""')}"`;

const downloadLeads = () => {
  const leads = getLeads();

  if (!leads.length) {
    if (formStatus) {
      formStatus.textContent = "No customer data saved yet.";
    }
    return;
  }

  const headers = ["Saved At", "Name", "Phone", "Email", "Favorite Service", "Product Interests", "Consent"];
  const rows = leads.map((lead) =>
    [
      lead.savedAt,
      lead.name,
      lead.phone,
      lead.email,
      lead.service,
      lead.interests.join("; "),
      lead.consent ? "Yes" : "No",
    ].map(toCsvValue),
  );
  const csv = [headers.map(toCsvValue), ...rows].map((row) => row.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "curtblendz-product-leads.csv";
  link.click();
  URL.revokeObjectURL(url);
  if (formStatus) {
    formStatus.textContent = `Exported ${leads.length} customer ${leads.length === 1 ? "lead" : "leads"}.`;
  }
};

const downloadBookings = () => {
  const bookings = getBookings();

  if (!bookings.length) {
    if (bookingStatus) {
      bookingStatus.textContent = "No booking requests saved yet.";
    }
    return;
  }

  const headers = [
    "Requested At",
    "Name",
    "Phone",
    "Service",
    "Preferred Date",
    "Preferred Time",
    "Client Type",
    "Notes",
    "Consent",
  ];
  const rows = bookings.map((booking) =>
    [
      booking.requestedAt,
      booking.name,
      booking.phone,
      booking.service,
      booking.date,
      booking.time,
      booking.clientType,
      booking.notes,
      booking.consent ? "Yes" : "No",
    ].map(toCsvValue),
  );
  const csv = [headers.map(toCsvValue), ...rows].map((row) => row.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "curtblendz-booking-requests.csv";
  link.click();
  URL.revokeObjectURL(url);
  if (bookingStatus) {
    bookingStatus.textContent = `Exported ${bookings.length} booking ${bookings.length === 1 ? "request" : "requests"}.`;
  }
};

if (leadForm) {
  setLeads(getLeads());

  leadForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(leadForm);
    const lead = {
      savedAt: new Date().toISOString(),
      name: formData.get("name").trim(),
      phone: formData.get("phone").trim(),
      email: formData.get("email").trim(),
      service: formData.get("service"),
      interests: formData.getAll("interests"),
      consent: formData.get("consent") === "on",
    };

    const leads = getLeads();
    const duplicateIndex = leads.findIndex(
      (savedLead) =>
        savedLead.email.toLowerCase() === lead.email.toLowerCase() || savedLead.phone === lead.phone,
    );

    if (duplicateIndex >= 0) {
      leads[duplicateIndex] = lead;
      if (formStatus) {
        formStatus.textContent = "Customer updated on the product list.";
      }
    } else {
      leads.push(lead);
      if (formStatus) {
        formStatus.textContent = "Customer saved to the product list.";
      }
    }

    setLeads(leads);
    leadForm.reset();
  });
}

if (exportButton) {
  exportButton.addEventListener("click", downloadLeads);
}

if (bookingForm) {
  setBookings(getBookings());

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(bookingForm);
    const booking = {
      requestedAt: new Date().toISOString(),
      name: formData.get("name").trim(),
      phone: formData.get("phone").trim(),
      service: formData.get("service"),
      date: formData.get("date"),
      time: formData.get("time"),
      clientType: formData.get("clientType"),
      notes: formData.get("notes").trim(),
      consent: formData.get("consent") === "on",
    };
    const bookings = getBookings();

    bookings.push(booking);
    setBookings(bookings);
    bookingForm.reset();

    if (bookingStatus) {
      bookingStatus.textContent = "Appointment request saved. Curt can follow up from the export.";
    }
  });
}

if (exportBookingsButton) {
  exportBookingsButton.addEventListener("click", downloadBookings);
}

window.addEventListener("scroll", syncScrollState, { passive: true });
syncScrollState();
