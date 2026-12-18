
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");

const identifier = document.getElementById("identifier");
const loginTitle = document.getElementById("login-title");
const loginSubtitle = document.getElementById("login-subtitle");
const forgotPasswordLink = document.getElementById("forgot-password-link");
const registerLink = document.getElementById("register-link");

// Identify which button was clicked on the homepage
const requestedRole = new URLSearchParams(window.location.search).get("role");

const selectedRole = requestedRole === "restaurant"
    ? "restaurant"
    : "customer";

// Display the correct login page
if (selectedRole === "restaurant") {

    loginTitle.textContent = "Restaurant Owner Login";
    loginSubtitle.textContent = "Sign in to manage your restaurant.";
    identifier.placeholder = "Email or phone number";

    forgotPasswordLink.href = "forgot-password.html?role=restaurant";

    registerLink.innerHTML =
        'New restaurant? <a href="restaurant-register.html">Register your restaurant</a>';

} else {

    loginTitle.textContent = "Customer Login";
    loginSubtitle.textContent = "Sign in to order your favourite food.";
    identifier.placeholder = "Email address";

    forgotPasswordLink.href = "forgot-password.html?role=customer";

    registerLink.innerHTML = "";

}

// Login functionality
loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const password = document.getElementById("password").value;

    const url = selectedRole === "customer"
        ? "http://localhost:8080/api/customers/login"
        : "http://localhost:8080/api/restaurants/login";

    const requestBody = selectedRole === "customer"
        ? {
            email: identifier.value.trim(),
            password: password
        }
        : {
            identifier: identifier.value.trim(),
            password: password
        };

    try {

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            throw new Error("Invalid email, phone or password");
        }

        const account = await response.json();

        if (selectedRole === "customer") {

            localStorage.setItem(
                "quickbiteCustomer",
                JSON.stringify(account)
            );

            window.location.href = "index.html";

        } else {

            localStorage.setItem(
                "quickbiteRestaurant",
                JSON.stringify(account)
            );

            window.location.href = "restaurant-dashboard.html";

        }

    } catch (error) {

        loginMessage.textContent = error.message;
        loginMessage.style.color = "#ff7777";

    }

});

const togglePassword = document.getElementById("toggle-password");
const passwordInput = document.getElementById("password");

togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.textContent = "🙈";
        togglePassword.setAttribute("aria-label", "Hide password");
    } else {
        passwordInput.type = "password";
        togglePassword.textContent = "👁";
        togglePassword.setAttribute("aria-label", "Show password");
    }

});


