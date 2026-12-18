
const checkoutItemsContainer = document.getElementById("checkout-items");
const checkoutTotalDisplay = document.getElementById("checkout-total");

const cartItems = JSON.parse(
    localStorage.getItem("quickbiteCart") || "[]"
);

const customer = JSON.parse(
    localStorage.getItem("quickbiteCustomer") || "null"
);

const savedAddressSelect = document.getElementById("saved-address-select");
const savedAddressMessage = document.getElementById("saved-address-message");

const customerNameInput = document.getElementById("customer-name");
const customerPhoneInput = document.getElementById("customer-phone");
const customerAddressInput = document.getElementById("customer-address");

// DISPLAY CHECKOUT ITEMS

function displayCheckoutItems() {
    checkoutItemsContainer.innerHTML = "";
    let total = 0;

    if (cartItems.length === 0) {
        checkoutItemsContainer.innerHTML =
            "<p>Your cart is empty. Please add food first.</p>";
        checkoutTotalDisplay.textContent = "0";
        return;
    }

    cartItems.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const itemElement = document.createElement("div");
        itemElement.className = "checkout-summary-item";

        const itemName = document.createElement("span");
        itemName.textContent = `${item.name} × ${item.quantity}`;

        const itemPrice = document.createElement("span");
        itemPrice.textContent = `₹${itemTotal}`;

        itemElement.appendChild(itemName);
        itemElement.appendChild(itemPrice);
        checkoutItemsContainer.appendChild(itemElement);
    });

    checkoutTotalDisplay.textContent = total;
}

displayCheckoutItems();

// LOAD SAVED ADDRESSES

async function loadSavedAddresses() {

    if (!customer || !customer.id) {
        savedAddressMessage.textContent =
            "Please log in to use your saved addresses.";
        return;
    }

    // Initially fill customer details
    customerNameInput.value = customer.fullName || "";
    customerPhoneInput.value = customer.phone || "";

    try {
        const response = await fetch(
            `http://localhost:8080/api/customers/${customer.id}/addresses`
        );

        if (!response.ok) {
            throw new Error("Unable to load saved addresses.");
        }

        const addresses = await response.json();

        savedAddressSelect.innerHTML = "";

        const manualOption = new Option(
            "Enter a New Address",
            ""
        );

        savedAddressSelect.add(manualOption);

        if (addresses.length === 0) {
            savedAddressMessage.textContent =
                "No saved addresses found. Please enter your delivery details.";

            return;
        }

        addresses.forEach(address => {

            const option = new Option(
                `${address.label} - ${address.recipientName}`,
                address.id
            );

            savedAddressSelect.add(option);
        });

        // Select default address, or the first address
        const defaultAddress =
            addresses.find(address => address.defaultAddress) || addresses[0];

        savedAddressSelect.value = String(defaultAddress.id);

        fillDeliveryDetails(defaultAddress);

        savedAddressMessage.textContent =
            "Your saved addresses are ready to use.";

    } catch (error) {
        console.error("Address loading error:", error);

        savedAddressMessage.textContent =
            "Unable to load saved addresses. You can enter your details manually.";
    }
}

// FILL DELIVERY DETAILS

function fillDeliveryDetails(address) {

    customerNameInput.value = address.recipientName || "";
    customerPhoneInput.value = address.phone || "";
    customerAddressInput.value = address.address || "";
}

// CHANGE SAVED ADDRESS

savedAddressSelect.addEventListener("change", async () => {

    const selectedId = savedAddressSelect.value;

    if (!selectedId) {

        customerNameInput.value = customer?.fullName || "";
        customerPhoneInput.value = customer?.phone || "";
        customerAddressInput.value = "";

        savedAddressMessage.textContent =
            "Enter the new recipient and delivery address.";

        return;
    }

    try {
        const response = await fetch(
            `http://localhost:8080/api/customers/${customer.id}/addresses`
        );

        if (!response.ok) {
            throw new Error("Unable to load address.");
        }

        const addresses = await response.json();

        const selectedAddress = addresses.find(
            address => String(address.id) === selectedId
        );

        if (selectedAddress) {
            fillDeliveryDetails(selectedAddress);

            savedAddressMessage.textContent =
                "Saved delivery address selected.";
        }

    } catch (error) {
        console.error(error);
        alert("Unable to select this address.");
    }
});

// LOAD ADDRESSES WHEN CHECKOUT OPENS

loadSavedAddresses();

// PLACE ORDER

const checkoutForm = document.getElementById("checkout-form");

checkoutForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (cartItems.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    if (!customer || !customer.id) {
        alert("Customer login details not found. Please log in first.");
        return;
    }

    const customerName = customerNameInput.value.trim();
    const customerPhone = customerPhoneInput.value.trim();
    const customerAddress = customerAddressInput.value.trim();

    if (!customerName || !customerPhone || !customerAddress) {
        alert("Please fill in all delivery details.");
        return;
    }

    const selectedPayment = document.querySelector(
        'input[name="payment-method"]:checked'
    );

    if (!selectedPayment) {
        alert("Please select a payment method.");
        return;
    }

    const orderPayload = {
        customer: {
            id: customer.id
        },
        paymentMethod: selectedPayment.value,
        deliveryAddress: customerAddress,
        orderItems: cartItems.map(item => ({
            foodItem: {
                id: item.foodId
            },
            quantity: item.quantity
        }))
    };

    try {
        const response = await fetch("http://localhost:8080/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(orderPayload)
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(error || "Unable to place order");
        }

        const savedOrder = await response.json();

        const order = {
            orderId: "QB" + savedOrder.id,
            customerName: customerName,
            customerPhone: customerPhone,
            customerAddress: savedOrder.deliveryAddress,
            paymentMethod: savedOrder.paymentMethod,
            items: savedOrder.orderItems.map(item => ({
                name: item.foodItem.foodName,
                price: item.price,
                quantity: item.quantity
            })),
            total: savedOrder.totalAmount,
            orderDate: savedOrder.orderDate
        };

        localStorage.setItem("quickbiteOrder", JSON.stringify(order));
        localStorage.removeItem("quickbiteCart");

        window.location.href = "order-success.html";

    } catch (error) {
        alert("Order failed: " + error.message);
    }
});
