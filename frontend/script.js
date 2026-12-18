
// QUICKBITE - MAIN JAVASCRIPT

let cartCount = 0;
let cartItems = [];

// HTML ELEMENTS
const categoryButtons = document.querySelectorAll(".category-card");
const restaurantGrid = document.getElementById("restaurant-grid");
let restaurantCards = [];
const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-button");
const cartCountDisplay = document.getElementById("cart-count");
const noResults = document.getElementById("no-results");

const menuModal = document.getElementById("menu-modal");
const menuRestaurantName = document.getElementById("menu-restaurant-name");
const menuRestaurantDescription = document.getElementById("menu-restaurant-description");
const foodMenuGrid = document.getElementById("food-menu-grid");
const closeMenuButton = document.getElementById("close-menu");
const cartModal = document.getElementById("cart-modal");
const closeCartButton = document.getElementById("close-cart");
const cartItemsContainer = document.getElementById("cart-items");

// LOAD RESTAURANTS FROM BACKEND

async function loadRestaurants() {

    try {
        const response = await fetch("http://localhost:8080/api/restaurants");

        if (!response.ok) {
            throw new Error("Unable to load restaurants");
        }

        const restaurants = await response.json();

        restaurantGrid.innerHTML = "";

        restaurants
            .filter(restaurant => restaurant.active)
            .forEach(restaurant => {

                const card = document.createElement("article");
                card.className = "restaurant-card";
                card.dataset.category = restaurant.cuisineType || "Other";

                card.innerHTML = `
                    <div class="restaurant-image">
                        <img
                            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=700"
                            alt="${restaurant.restaurantName}"
                        >
                    </div>

                    <div class="restaurant-info">
                        <div class="restaurant-title">
                            <h3>${restaurant.restaurantName}</h3>
                        </div>

                        <p>${restaurant.description || "Delicious food awaits you."}</p>

                        <div class="restaurant-details">
                            <span>${restaurant.cuisineType || "Restaurant"}</span>
                        </div>

                        <button class="menu-button" data-restaurant="${restaurant.id}">
                            Explore Menu →
                        </button>
                    </div>
                `;

                restaurantGrid.appendChild(card);
            });

        restaurantCards = document.querySelectorAll(".restaurant-card");

    } catch (error) {
        console.error(error);
        restaurantGrid.textContent = "Unable to load restaurants.";
    }
}

loadRestaurants();


// 1. CATEGORY FILTERING

categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {

        const selectedCategory = button.dataset.category;

        categoryButtons.forEach((btn) => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        restaurantCards.forEach((card) => {

            const category = card.dataset.category;

            card.style.display =
                selectedCategory === "All" || category === selectedCategory
                    ? "block"
                    : "none";
        });

        checkNoResults();
    });
});


// 2. RESTAURANT SEARCH

function searchRestaurants() {

    const searchText = searchInput.value.trim().toLowerCase();

    restaurantCards.forEach((card) => {

        const restaurantDetails = card.innerText.toLowerCase();

        card.style.display = restaurantDetails.includes(searchText)
            ? "block"
            : "none";
    });

    categoryButtons.forEach((button) => {
        button.classList.remove("active");
    });

    checkNoResults();
}

searchButton.addEventListener("click", searchRestaurants);
searchInput.addEventListener("input", searchRestaurants);


// 3. CHECK SEARCH RESULTS

function checkNoResults() {

    const visibleCards = Array.from(restaurantCards).filter(
        (card) => card.style.display !== "none"
    );

    noResults.style.display =
        visibleCards.length === 0 ? "block" : "none";
}



// 4. OPEN RESTAURANT MENU 

// 4. OPEN RESTAURANT MENU FROM BACKEND

restaurantGrid.addEventListener("click", async (event) => {

    const button = event.target.closest(".menu-button");

    if (!button) return;

    const restaurantId = button.dataset.restaurant;

    try {
        const response = await fetch(
            `http://localhost:8080/api/food-items/restaurant/${restaurantId}`
        );

        if (!response.ok) {
            throw new Error("Unable to load menu");
        }

        const foods = await response.json();

        const restaurant = restaurantCards.length
            ? Array.from(restaurantCards).find(
                card => card.querySelector(".menu-button").dataset.restaurant === restaurantId
            )
            : null;

        menuRestaurantName.textContent =
            restaurant?.querySelector("h3")?.textContent || "Restaurant Menu";

        menuRestaurantDescription.textContent =
            restaurant?.querySelector(".restaurant-info > p")?.textContent || "";

        foodMenuGrid.innerHTML = "";

        foods.filter(food => food.available).forEach(food => {

            const foodCard = document.createElement("div");
            foodCard.className = "food-item";

            foodCard.innerHTML = `
                <img src="${food.imageUrl || ""}" alt="${food.foodName}">

                <div class="food-item-info">
                    <h3>${food.foodName}</h3>
                    <p>${food.description || ""}</p>

                    <div class="food-item-bottom">
                        <span class="food-price">₹${food.price}</span>
                        <button class="add-food-button">ADD +</button>
                    </div>
                </div>
            `;

            const addButton = foodCard.querySelector(".add-food-button");

            addButton.addEventListener("click", () => {

                const existingItem = cartItems.find(
                    item => item.foodId === food.id
                );

                if (existingItem) {
                    existingItem.quantity++;
                } else {
                    cartItems.push({
                        foodId: food.id,
                        restaurantId: Number(restaurantId),
                        name: food.foodName,
                        price: food.price,
                        quantity: 1
                    });
                }

                updateCart();

                addButton.textContent = "ADDED ✓";
                addButton.disabled = true;
            });

            foodMenuGrid.appendChild(foodCard);
        });

        if (foodMenuGrid.innerHTML === "") {
            foodMenuGrid.textContent = "No available food items.";
        }

        menuModal.style.display = "block";
        document.body.style.overflow = "hidden";

    } catch (error) {
        alert(error.message);
    }
});


// 5. CLOSE RESTAURANT MENU

closeMenuButton.addEventListener("click", () => {

    menuModal.style.display = "none";

    document.body.style.overflow = "auto";
});

menuModal.addEventListener("click", (event) => {

    if (event.target === menuModal) {

        menuModal.style.display = "none";

        document.body.style.overflow = "auto";
    }
});

// 6. CART FUNCTIONALITY

function displayCart() {

    cartItemsContainer.innerHTML = "";

    if (cartItems.length === 0) {
        cartItemsContainer.innerHTML = "<p>Your cart is empty.</p>";
    }

    cartItems.forEach((item, index) => {

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p>₹${item.price} × ${item.quantity}</p>
            </div>

            <div class="cart-item-actions">
                <button class="decrease-quantity">−</button>

                <span>${item.quantity}</span>

                <button class="increase-quantity">+</button>

                <button class="remove-cart-item">Remove</button>
            </div>
        `;

        cartItem.querySelector(".increase-quantity").addEventListener("click", () => {
            item.quantity++;
            updateCart();
        });

        cartItem.querySelector(".decrease-quantity").addEventListener("click", () => {
            item.quantity--;

            if (item.quantity <= 0) {
                cartItems.splice(index, 1);
            }

            updateCart();
        });

        cartItem.querySelector(".remove-cart-item").addEventListener("click", () => {
            cartItems.splice(index, 1);
            updateCart();
        });

        cartItemsContainer.appendChild(cartItem);
    });

    const total = cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    document.getElementById("cart-total").textContent = total;
}


// UPDATE CART

function updateCart() {

    cartCount = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
    );

    cartCountDisplay.textContent = cartCount;

    displayCart();
}


// OPEN CART

document.getElementById("cart-button").addEventListener("click", () => {

    displayCart();

    cartModal.style.display = "block";
    document.body.style.overflow = "hidden";
});


// CLOSE CART

closeCartButton.addEventListener("click", () => {

    cartModal.style.display = "none";
    document.body.style.overflow = "auto";
});

// PROCEED TO CHECKOUT

document.getElementById("checkout-button").addEventListener("click", () => {

    if (cartItems.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    localStorage.setItem("quickbiteCart", JSON.stringify(cartItems));

    window.location.href = "checkout.html";
});

// 7. CUSTOMER AND RESTAURANT LOGIN

const loginButton = document.getElementById("login-button");
const restaurantLoginButton = document.getElementById("restaurant-login-button");

loginButton.addEventListener("click", () => {
    window.location.href = "restaurant-login.html?role=customer";
});

restaurantLoginButton.addEventListener("click", () => {
    window.location.href = "restaurant-login.html?role=restaurant";
});

// REGISTRATION MODAL

const registerModal = document.getElementById("register-modal");

document.getElementById("show-register").addEventListener("click", (event) => {
    event.preventDefault();
    loginModal.style.display = "none";
    registerModal.style.display = "block";
});

document.getElementById("close-register").addEventListener("click", () => {
    registerModal.style.display = "none";
    document.body.style.overflow = "auto";
});

// CUSTOMER REGISTRATION API

const registerForm = document.getElementById("register-form");

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const customer = {
        fullName: document.getElementById("register-name").value,
        email: document.getElementById("register-email").value,
        phone: document.getElementById("register-phone").value,
        password: document.getElementById("register-password").value,
        address: document.getElementById("register-address").value
    };

    try {
        const response = await fetch("http://localhost:8080/api/customers", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(customer)
        });

        if (!response.ok) {
            alert("Registration failed. Please check your details.");
            return;
        }

        const data = await response.json();

        alert("Welcome to QuickBite, " + data.fullName + "!");

        registerForm.reset();
        registerModal.style.display = "none";
        document.body.style.overflow = "auto";

    } catch (error) {
        alert("Unable to connect to QuickBite server.");
    }
});


// CUSTOMER PROFILE

const profileButton = document.getElementById("profile-button");
const customerLoginButton = document.getElementById("login-button");
const profileModal = document.getElementById("profile-modal");
const closeProfile = document.getElementById("close-profile");

let currentCustomer = null;
let editingAddressId = null;

// SHOW PROFILE BUTTON WHEN CUSTOMER IS LOGGED IN

function updateProfileButton() {
    const loggedInCustomer = localStorage.getItem("quickbiteCustomer");

    if (loggedInCustomer) {
        customerLoginButton.style.display = "none";
        profileButton.style.display = "inline-block";
    } else {
        customerLoginButton.style.display = "inline-block";
        profileButton.style.display = "none";
    }
}

updateProfileButton();

// OPEN PROFILE

profileButton.addEventListener("click", async () => {

    try {
        currentCustomer = JSON.parse(
            localStorage.getItem("quickbiteCustomer")
        );

        if (!currentCustomer) return;

        document.getElementById("profile-name").textContent =
            currentCustomer.fullName;

        document.getElementById("profile-email").textContent =
            currentCustomer.email;

        document.getElementById("profile-phone").textContent =
            currentCustomer.phone;

        profileModal.style.display = "flex";

        document.getElementById("edit-profile-form").style.display = "none";
        document.getElementById("address-form").style.display = "none";

        await loadSavedAddresses();

    } catch (error) {
        console.error(error);
        alert("Unable to open your profile.");
    }
});

// CLOSE PROFILE

closeProfile.addEventListener("click", () => {
    profileModal.style.display = "none";
});

// EDIT PERSONAL DETAILS

document.getElementById("edit-profile-button").addEventListener("click", () => {

    document.getElementById("edit-name").value = currentCustomer.fullName;
    document.getElementById("edit-email").value = currentCustomer.email;
    document.getElementById("edit-phone").value = currentCustomer.phone;

    document.getElementById("edit-profile-form").style.display = "block";
});

document.getElementById("cancel-profile-edit").addEventListener("click", () => {
    document.getElementById("edit-profile-form").style.display = "none";
});

// SAVE PERSONAL DETAILS

document.getElementById("save-profile-button").addEventListener("click", async () => {

    const updatedCustomer = {
        fullName: document.getElementById("edit-name").value.trim(),
        email: document.getElementById("edit-email").value.trim(),
        phone: document.getElementById("edit-phone").value.trim()
    };

    if (!updatedCustomer.fullName || !updatedCustomer.email || !updatedCustomer.phone) {
        alert("Please fill all fields.");
        return;
    }

    try {
        const response = await fetch(
            `http://localhost:8080/api/customers/${currentCustomer.id}/profile`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updatedCustomer)
            }
        );

        if (!response.ok) {
            alert("Unable to update profile. Email may already be registered.");
            return;
        }

        currentCustomer = await response.json();

        localStorage.setItem(
            "quickbiteCustomer",
            JSON.stringify(currentCustomer)
        );

        document.getElementById("profile-name").textContent = currentCustomer.fullName;
        document.getElementById("profile-email").textContent = currentCustomer.email;
        document.getElementById("profile-phone").textContent = currentCustomer.phone;

        document.getElementById("edit-profile-form").style.display = "none";

        alert("Profile updated successfully!");

    } catch (error) {
        console.error(error);
        alert("Could not connect to server.");
    }
});

// LOAD SAVED ADDRESSES

async function loadSavedAddresses() {

    const container = document.getElementById("saved-addresses");

    try {
        const response = await fetch(
            `http://localhost:8080/api/customers/${currentCustomer.id}/addresses`
        );

        if (!response.ok) {
            throw new Error("Address loading failed");
        }

        const addresses = await response.json();

        container.innerHTML = "";

        if (addresses.length === 0) {
            container.textContent = "No saved addresses yet.";
            return;
        }

        addresses.forEach(address => {

            const card = document.createElement("div");

            card.style.padding = "12px";
            card.style.margin = "10px 0";
            card.style.border = "1px solid var(--border)";
            card.style.borderRadius = "10px";

            card.innerHTML = `
                <h4>
                    ${address.label}
                    ${address.defaultAddress ? "⭐ Default" : ""}
                </h4>

                <p>${address.recipientName}</p>
                <p>${address.phone}</p>
                <p>${address.address}</p>

                <button class="edit-address-button">Edit</button>
                <button class="delete-address-button">Delete</button>

                ${address.defaultAddress ? "" :
                    '<button class="default-address-button">Make Default</button>'}
            `;

            // EDIT ADDRESS

            card.querySelector(".edit-address-button").addEventListener("click", () => {

                editingAddressId = address.id;

                document.getElementById("address-form-title").textContent = "Edit Address";
                document.getElementById("address-label").value = address.label;
                document.getElementById("recipient-name").value = address.recipientName;
                document.getElementById("recipient-phone").value = address.phone;
                document.getElementById("delivery-address").value = address.address;
                document.getElementById("default-address").checked = address.defaultAddress;

                document.getElementById("address-form").style.display = "block";
            });

            // DELETE ADDRESS

            card.querySelector(".delete-address-button").addEventListener("click", async () => {

                if (!confirm("Are you sure you want to delete this address?")) {
                    return;
                }

                try {
                    const result = await fetch(
                        `http://localhost:8080/api/customers/${currentCustomer.id}/addresses/${address.id}`,
                        {
                            method: "DELETE"
                        }
                    );

                    if (!result.ok) {
                        throw new Error("Delete failed");
                    }

                    alert("Address deleted successfully!");

                    await loadSavedAddresses();

                } catch (error) {
                    console.error(error);
                    alert("Could not delete address.");
                }
            });

            // SET DEFAULT ADDRESS

            const defaultButton = card.querySelector(".default-address-button");

            if (defaultButton) {

                defaultButton.addEventListener("click", async () => {

                    try {
                        const result = await fetch(
                            `http://localhost:8080/api/customers/${currentCustomer.id}/addresses/${address.id}/default`,
                            {
                                method: "PUT"
                            }
                        );

                        if (!result.ok) {
                            throw new Error("Default address update failed");
                        }

                        alert("Default address updated!");

                        await loadSavedAddresses();

                    } catch (error) {
                        console.error(error);
                        alert("Could not update default address.");
                    }
                });
            }

            container.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        container.textContent = "Unable to load addresses.";
    }
}

// ADD NEW ADDRESS

document.getElementById("add-address-button").addEventListener("click", () => {

    editingAddressId = null;

    document.getElementById("address-form-title").textContent = "Add New Address";

    document.getElementById("address-label").value = "";
    document.getElementById("recipient-name").value = "";
    document.getElementById("recipient-phone").value = "";
    document.getElementById("delivery-address").value = "";
    document.getElementById("default-address").checked = false;

    document.getElementById("address-form").style.display = "block";
});

// CANCEL ADDRESS FORM

document.getElementById("cancel-address-button").addEventListener("click", () => {
    document.getElementById("address-form").style.display = "none";
});

// SAVE ADDRESS

document.getElementById("save-address-button").addEventListener("click", async () => {

    const addressData = {
        label: document.getElementById("address-label").value.trim(),
        recipientName: document.getElementById("recipient-name").value.trim(),
        phone: document.getElementById("recipient-phone").value.trim(),
        address: document.getElementById("delivery-address").value.trim(),
        defaultAddress: document.getElementById("default-address").checked
    };

    if (
        !addressData.label ||
        !addressData.recipientName ||
        !addressData.phone ||
        !addressData.address
    ) {
        alert("Please fill all address fields.");
        return;
    }

    const url = editingAddressId
        ? `http://localhost:8080/api/customers/${currentCustomer.id}/addresses/${editingAddressId}`
        : `http://localhost:8080/api/customers/${currentCustomer.id}/addresses`;

    try {
        const response = await fetch(url, {
            method: editingAddressId ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(addressData)
        });

        if (!response.ok) {
            throw new Error("Address save failed");
        }

        alert(editingAddressId ? "Address updated!" : "Address added!");

        document.getElementById("address-form").style.display = "none";

        editingAddressId = null;

        await loadSavedAddresses();

    } catch (error) {
        console.error(error);
        alert("Could not save address.");
    }
});

// LOGOUT

document.getElementById("logout-button").addEventListener("click", () => {

    if (!confirm("Are you sure you want to logout?")) {
        return;
    }

    localStorage.removeItem("quickbiteCustomer");

    currentCustomer = null;

    profileModal.style.display = "none";

    updateProfileButton();

    alert("Logged out successfully!");
});


