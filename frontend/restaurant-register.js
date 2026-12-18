const registerForm = document.getElementById("restaurant-register-form");
const registerMessage = document.getElementById("register-message");

registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const restaurant = {
        restaurantName: document.getElementById("restaurantName").value.trim(),
        description: document.getElementById("description").value.trim(),
        address: document.getElementById("address").value.trim(),
        cuisineType: document.getElementById("cuisineType").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    };

    try {
        const response = await fetch("http://localhost:8080/api/restaurants", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(restaurant)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Restaurant registration failed");
        }

        registerMessage.textContent = "Restaurant registered successfully! Redirecting to login...";
        registerMessage.style.color = "#4caf50";

        registerForm.reset();

        setTimeout(() => {
            window.location.href = "restaurant-login.html";
        }, 1500);

    } catch (error) {
        registerMessage.textContent = error.message;
        registerMessage.style.color = "#ff7777";
    }
});