// Lets you tap the small camera badge on any avatar to pick a photo from
// your device (phone gallery or files) and use it as that contact's picture.
// The chosen photo is stored in the browser (localStorage) so it stays in
// place next time you open the page, on every avatar that shares the same
// contact key (contacts list + chat header).

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".avatar-img[data-photo-key]").forEach(setupAvatarUpload);
});

function setupAvatarUpload(avatarEl) {
  const key = avatarEl.dataset.photoKey;
  const img = avatarEl.querySelector("img");
  if (!img) return;

  // Restore a previously chosen photo, if any.
  const saved = localStorage.getItem("contactPhoto:" + key);
  if (saved) img.src = saved;

  // Hidden file input that opens the device's photo picker.
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.className = "avatar-upload-input";
  avatarEl.appendChild(fileInput);

  // Small camera badge overlaid on the avatar to trigger the picker.
  const editBadge = document.createElement("span");
  editBadge.className = "avatar-edit-btn";
  editBadge.setAttribute("role", "button");
  editBadge.setAttribute("tabindex", "0");
  editBadge.setAttribute("aria-label", "Change photo");
  editBadge.textContent = "\u{1F4F7}"; // camera emoji
  avatarEl.appendChild(editBadge);

  const openPicker = (event) => {
    event.stopPropagation();
    fileInput.click();
  };

  editBadge.addEventListener("click", openPicker);
  editBadge.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker(event);
    }
  });
  fileInput.addEventListener("click", (event) => event.stopPropagation());

  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      localStorage.setItem("contactPhoto:" + key, dataUrl);
      // Update every avatar on the page that shares this contact key
      // (e.g. the contacts list AND the chat header for the same person).
      document
        .querySelectorAll('.avatar-img[data-photo-key="' + key + '"] img')
        .forEach((otherImg) => {
          otherImg.src = dataUrl;
        });
    };
    reader.readAsDataURL(file);
  });
}
