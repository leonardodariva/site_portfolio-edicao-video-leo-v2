const dialog = document.querySelector("#media-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogDescription = document.querySelector("#dialog-description");
const dialogClose = document.querySelector(".dialog-close");
const dialogVideo = document.querySelector(".dialog-video");
const dialogPlaceholder = document.querySelector(".dialog-placeholder");

const gallery = document.querySelector(".dialog-gallery");
const galleryPages = gallery.querySelector(".gallery-pages");
const galleryPrev = gallery.querySelector(".gallery-prev");
const galleryNext = gallery.querySelector(".gallery-next");
const galleryPosition = gallery.querySelector(".gallery-position");
const pageCount = galleryPages.children.length;
let galleryPage = 0;
let lastWheelTurn = -Infinity;

function updateGalleryPage(index) {
  galleryPage = index;
  galleryPosition.textContent = (index + 1) + " / " + pageCount;
  galleryPrev.disabled = index === 0;
  galleryNext.disabled = index === pageCount - 1;
}

function turnGalleryPage(direction) {
  const index = Math.max(0, Math.min(pageCount - 1, galleryPage + direction));
  galleryPages.scrollLeft = index * galleryPages.clientWidth;
  updateGalleryPage(index);
}

galleryPrev.addEventListener("click", () => turnGalleryPage(-1));
galleryNext.addEventListener("click", () => turnGalleryPage(1));
galleryPages.addEventListener("scroll", () => {
  if (!gallery.hidden && galleryPages.clientWidth) {
    updateGalleryPage(Math.round(galleryPages.scrollLeft / galleryPages.clientWidth));
  }
});
galleryPages.addEventListener("wheel", (event) => {
  if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
  event.preventDefault();
  const now = performance.now();
  if (now - lastWheelTurn < 300) return;
  lastWheelTurn = now;
  turnGalleryPage(Math.sign(event.deltaY));
}, { passive: false });
dialog.addEventListener("keydown", (event) => {
  if (gallery.hidden || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  turnGalleryPage(event.key === "ArrowLeft" ? -1 : 1);
});

document.querySelectorAll("button.media-card").forEach((card) => {
  card.addEventListener("click", () => {
    dialogTitle.textContent = card.dataset.title;
    const description = card.dataset.description || "";
    dialogDescription.textContent = description;
    dialogDescription.hidden = !description;
    const videoUrl = card.dataset.video;
    dialogVideo.hidden = !videoUrl;
    const isGallery = card.hasAttribute("data-gallery");
    gallery.hidden = !isGallery;
    dialog.classList.toggle("media-dialog-gallery", isGallery);
    dialogPlaceholder.hidden = Boolean(videoUrl) || isGallery;
    if (videoUrl) {
      const poster = card.querySelector(".media-poster");
      if (poster) dialogVideo.poster = poster.src;
      else dialogVideo.removeAttribute("poster");
      dialogVideo.src = videoUrl;
    }
    dialog.showModal();
    if (isGallery) {
      galleryPages.scrollLeft = 0;
      updateGalleryPage(0);
      lastWheelTurn = -Infinity;
    }
    if (videoUrl) {
      dialogVideo.play().catch(() => {
        // Keep the native controls available if playback is blocked.
      });
    }
  });
});

dialogClose.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog || event.target.matches(".dialog-inner, .dialog-stage")) dialog.close();
});
dialog.addEventListener("close", () => {
  dialogVideo.pause();
  dialogVideo.removeAttribute("src");
  dialogVideo.removeAttribute("poster");
  dialogVideo.load();
});

const copyEmail = document.querySelector(".copy-email");
const emailAddress = document.querySelector("#contact-email .contact-handle");
const copyStatus = document.querySelector(".copy-status");

if (navigator.clipboard?.writeText) {
  copyEmail.hidden = false;
  copyEmail.addEventListener("click", async () => {
    copyStatus.textContent = "";
    try {
      await navigator.clipboard.writeText(emailAddress.textContent);
      copyStatus.textContent = copyEmail.dataset.copied;
    } catch {
      copyStatus.textContent = copyEmail.dataset.failed;
    }
  });
}

const contactForm = document.querySelector("#contact-form");
const contactStatus = contactForm.querySelector(".form-status");
const contactSubmit = contactForm.querySelector('button[type="submit"]');
const contactMessages = document.documentElement.lang === "en"
  ? {
    sending: "Sending your message…",
    success: "Message sent. Thanks for getting in touch!",
    error: "Your message could not be sent. Try again or use the email address above.",
  }
  : {
    sending: "Enviando sua mensagem…",
    success: "Mensagem enviada. Obrigado pelo contato!",
    error: "Não foi possível enviar a mensagem. Tente novamente ou use o e-mail acima.",
  };

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (contactSubmit.disabled) return;

  const data = new URLSearchParams(new FormData(contactForm));
  contactSubmit.disabled = true;
  contactStatus.textContent = contactMessages.sending;

  try {
    const response = await fetch(contactForm.action, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: data,
    });
    if (!response.ok) throw new Error("Form submission failed");
    contactForm.reset();
    contactStatus.textContent = contactMessages.success;
  } catch {
    contactStatus.textContent = contactMessages.error;
  } finally {
    contactSubmit.disabled = false;
  }
});
