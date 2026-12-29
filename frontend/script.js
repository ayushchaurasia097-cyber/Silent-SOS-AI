document.addEventListener("DOMContentLoaded", () => {
    const sosBtn = document.getElementById("sosBtn");
    const cancelBtn = document.getElementById("cancelBtn");
    const statusText = document.getElementById("statusText");
    const alertBox = document.getElementById("alertBox");
    const locationInfo = document.getElementById("locationInfo");
    const mapLink = document.getElementById("mapLink");
    const whatsappLink = document.getElementById("whatsappLink");

    const contactName = document.getElementById("contactName");
    const contactPhone = document.getElementById("contactPhone");
    const addContactBtn = document.getElementById("addContactBtn");
    const contactList = document.getElementById("contactList");

    let countdownTimer = null;
    let contacts = JSON.parse(localStorage.getItem("sosContacts")) || [];

    function renderContacts() {
        contactList.innerHTML = "";
        if (contacts.length === 0) {
            contactList.innerHTML = `<li style="color:#94A3B8; justify-content:center;">No contacts saved yet</li>`;
            return;
        }
        contacts.forEach((c, index) => {
            const li = document.createElement("li");
            li.innerHTML = `
                <span><strong>${c.name}</strong> (${c.phone})</span>
                <button class="delete-btn" onclick="deleteContact(${index})">Remove</button>
            `;
            contactList.appendChild(li);
        });
    }

    window.deleteContact = function (index) {
        contacts.splice(index, 1);
        localStorage.setItem("sosContacts", JSON.stringify(contacts));
        renderContacts();
    };

    addContactBtn.addEventListener("click", () => {
        const name = contactName.value.trim();
        const phone = contactPhone.value.trim().replace(/\D/g, "");
        if (!name || !phone) {
            alert("Please enter both Name and Phone Number!");
            return;
        }
        contacts.push({ name, phone });
        localStorage.setItem("sosContacts", JSON.stringify(contacts));
        contactName.value = "";
        contactPhone.value = "";
        renderContacts();
    });

    sosBtn.addEventListener("click", () => {
        if (countdownTimer) return;
        let seconds = 5;
        statusText.textContent = `Sending SOS alert in ${seconds}s...`;
        cancelBtn.classList.remove("hidden");

        countdownTimer = setInterval(() => {
            seconds--;
            if (seconds > 0) {
                statusText.textContent = `Sending SOS alert in ${seconds}s...`;
            } else {
                clearInterval(countdownTimer);
                countdownTimer = null;
                cancelBtn.classList.add("hidden");
                triggerEmergencyAlert();
            }
        }, 1000);
    });

    cancelBtn.addEventListener("click", () => {
        clearInterval(countdownTimer);
        countdownTimer = null;
        cancelBtn.classList.add("hidden");
        statusText.textContent = "SOS Cancelled. Tap SOS anytime.";
    });

    function triggerEmergencyAlert() {
        statusText.textContent = "🚨 SOS Triggered!";
        alertBox.classList.remove("hidden");
        locationInfo.textContent = "Fetching live GPS coordinates...";

        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude.toFixed(5);
                    const lng = position.coords.longitude.toFixed(5);
                    const googleMapsUrl = `https://google.com{lat},${lng}`;

                    locationInfo.textContent = `Live Coordinates: ${lat}, ${lng}`;
                    mapLink.href = googleMapsUrl;
                    mapLink.classList.remove("hidden");

                    const message = encodeURIComponent(
                        `🚨 EMERGENCY SOS! I need help immediately. My live location: ${googleMapsUrl}`
                    );
                    const targetPhone = contacts.length > 0 ? contacts[0].phone : "";
                    whatsappLink.href = `https://wa.me{targetPhone}?text=${message}`;
                    whatsappLink.classList.remove("hidden");
                },
                () => {
                    locationInfo.textContent = "Location permission denied. Enable GPS to share exact coordinates.";
                    const message = encodeURIComponent("🚨 EMERGENCY SOS! I need help immediately.");
                    const targetPhone = contacts.length > 0 ? contacts[0].phone : "";
                    whatsappLink.href = `https://wa.me{targetPhone}?text=${message}`;
                    whatsappLink.classList.remove("hidden");
                }
            );
        } else {
            locationInfo.textContent = "Geolocation not supported on this browser.";
        }
    }

    renderContacts();
});

