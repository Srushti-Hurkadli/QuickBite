
const forgotPasswordForm = document.getElementById("forgot-password-form");
const resetMessage = document.getElementById("reset-message");

const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const newPasswordInput = document.getElementById("newPassword");
const confirmPasswordInput = document.getElementById("confirmPassword");

// Identify the account type from the URL
const requestedRole = new URLSearchParams(window.location.search).get("role");

const selectedRole = requestedRole === "restaurant"
    ? "restaurant"
    : "customer";

// Update page details based on account type
const resetTitle = document.getElementById("reset-title");
const resetSubtitle = document.getElementById("reset-subtitle");
const backToLogin = document.getElementById("back-to-login");

if (selectedRole === "restaurant") {

    resetTitle.textContent = "Restaurant Password Reset";
    resetSubtitle.textContent =
        "Verify your registered restaurant account to continue.";

    backToLogin.href = "restaurant-login.html?role=restaurant";

} else {

    resetTitle.textContent = "Customer Password Reset";
    resetSubtitle.textContent =
        "Verify your registered customer account to continue.";

    backToLogin.href = "restaurant-login.html?role=customer";

}

// Show / Hide password function
function setupPasswordToggle(buttonId, inputElement) {

    const toggleButton = document.getElementById(buttonId);

    toggleButton.addEventListener("click", function () {

        if (inputElement.type === "password") {

            inputElement.type = "text";
            toggleButton.textContent = "🙈";

        } else {

            inputElement.type = "password";
            toggleButton.textContent = "👁";

        }

    });

}

setupPasswordToggle("toggle-new-password", newPasswordInput);

setupPasswordToggle("toggle-confirm-password", confirmPasswordInput);

// Password reset
forgotPasswordForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    resetMessage.textContent = "";

    // Check password confirmation
    if (newPassword !== confirmPassword) {

        resetMessage.textContent = "Passwords do not match.";
        resetMessage.style.color = "#ff7777";
        return;

    }

    // Select the correct backend endpoint
    const url = selectedRole === "customer"
        ? "http://localhost:8080/api/customers/forgot-password"
        : "http://localhost:8080/api/restaurants/forgot-password";

    try {

        const response = await fetch(url, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                phone: phone,
                newPassword: newPassword
            })

        });

        const result = await response.text();

        if (!response.ok) {
            throw new Error(result || "Unable to reset password.");
        }

        resetMessage.textContent = "Password reset successfully!";
        resetMessage.style.color = "#4caf50";

        forgotPasswordForm.reset();

        setTimeout(function () {
            window.location.href = backToLogin.href;
        }, 1500);

    } catch (error) {

        resetMessage.textContent = error.message;
        resetMessage.style.color = "#ff7777";

    }

});
